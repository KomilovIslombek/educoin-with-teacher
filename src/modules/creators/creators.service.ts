import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';
import argon from 'argon2';
import { RedisService } from '../../common/redis/redis.service.js';

@Injectable()
export class CreatorsService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async getAllCreators() {
    let creators = await this.prisma.creator.findMany({
      select: {
        id: true,
        fullname: true,
        phone: true,
        email: true,
        status: true,
        center_id: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' },
    });

    return {
      success: true,
      data: creators,
    };
  }

  async createCreator(payload: CreateCreatorDto) {
    const existOtp = await this.redisService.get(`otp:${payload.email}`);

    if (existOtp !== String(payload.otp)) {
      throw new BadRequestException('Otp code is wrong or expired');
    }

    let existCreator = await this.prisma.creator.findFirst({
      where: {
        OR: [{ email: payload.email }, { phone: payload.phone }],
      },
    });

    if (existCreator) {
      throw new ConflictException('Creator already exists');
    }

    // Users and creators log in through the same /auth/login by phone, and
    // @unique only holds inside one table: a phone already used by a user
    // would make this creator impossible to log in as.
    const existUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: payload.email }, { phone: payload.phone }],
      },
      select: { id: true },
    });

    if (existUser) {
      throw new ConflictException('Phone or email is already used by a user');
    }

    const hashedPass = await argon.hash(payload.password);

    await this.prisma.creator.create({
      data: {
        fullname: payload.fullname,
        phone: payload.phone,
        email: payload.email,
        password: hashedPass,
        center_id: payload.center_id,
      },
    });

    await this.redisService.del(`otp:${payload.email}`);

    return {
      success: true,
      message: 'Creator created efficiently',
    };
  }
}
