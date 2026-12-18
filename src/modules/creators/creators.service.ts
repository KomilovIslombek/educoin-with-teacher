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

  async createCreator(payload: CreateCreatorDto) {
    const existOtp = await this.redisService.get(`otp:${payload.email}`);

    if (existOtp !== String(payload.otp)) {
      throw new BadRequestException('Otp code is wrong or expired');
    }

    const existCreator = await this.prisma.creator.findFirst({
      where: {
        OR: [{ email: payload.email }, { phone: payload.phone }],
      },
    });

    if (existCreator) {
      throw new ConflictException('Creator already exists');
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
