import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';
import { UpdateCreatorDto } from './dto/update.creator.dto.js';
import argon from 'argon2';
import { RedisService } from '../../common/redis/redis.service.js';
import { Roles } from '../../generated/prisma/enums.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';

// Every field except the password hash.
const creatorFields = {
  id: true,
  fullname: true,
  phone: true,
  email: true,
  status: true,
  center_id: true,
  created_at: true,
  updated_at: true,
} as const;

@Injectable()
export class CreatorsService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  // Superadmin sees every creator; a creator sees the creators of their center.
  private scope(user: JwtPayload) {
    return user.role === Roles.superadmin ? {} : { center_id: user.center_id };
  }

  async getAllCreators(user: JwtPayload) {
    const creators = await this.prisma.creator.findMany({
      where: this.scope(user),
      select: creatorFields,
      orderBy: { created_at: 'desc' },
    });

    return {
      success: true,
      data: creators,
    };
  }

  async getOneCreator(id: number, user: JwtPayload) {
    return {
      success: true,
      data: await this.findCreatorOrThrow(id, user),
    };
  }

  async createCreator(payload: CreateCreatorDto) {
    const existOtp = await this.redisService.get(`otp:${payload.email}`);

    if (existOtp !== String(payload.otp)) {
      throw new BadRequestException('Otp code is wrong or expired');
    }

    await this.ensureCenterExists(payload.center_id);
    await this.ensurePhoneEmailFree(payload);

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

  async updateCreator(id: number, payload: UpdateCreatorDto, user: JwtPayload) {
    await this.findCreatorOrThrow(id, user);

    if (user.role === Roles.creator) {
      // A creator can see colleagues of the same center, but edit only themself,
      // and cannot move themself to another center.
      if (id !== user.id) {
        throw new ForbiddenException('You can only update your own profile');
      }
      if (payload.center_id !== undefined) {
        throw new ForbiddenException('Only a superadmin can change the center');
      }
    }

    if (payload.center_id !== undefined) {
      await this.ensureCenterExists(payload.center_id);
    }
    await this.ensurePhoneEmailFree(payload, id);

    await this.prisma.creator.update({
      where: { id },
      data: {
        ...payload,
        ...(payload.password
          ? { password: await argon.hash(payload.password) }
          : {}),
      },
    });

    return {
      success: true,
      message: 'Creator updated',
    };
  }

  async deleteCreator(id: number, user: JwtPayload) {
    await this.findCreatorOrThrow(id, user);

    await this.prisma.creator.delete({ where: { id } });

    return {
      success: true,
      message: 'Creator deleted',
    };
  }

  // A creator of another center answers 404, so other centers' ids stay hidden.
  private async findCreatorOrThrow(id: number, user: JwtPayload) {
    const creator = await this.prisma.creator.findFirst({
      where: { id, ...this.scope(user) },
      select: creatorFields,
    });

    if (!creator) {
      throw new NotFoundException('Creator not found');
    }

    return creator;
  }

  // Without this check a missing center_id fails on the foreign key with a 500.
  private async ensureCenterExists(centerId: number) {
    const center = await this.prisma.center.findUnique({
      where: { id: centerId },
      select: { id: true },
    });

    if (!center) {
      throw new NotFoundException('Center not found');
    }
  }

  // Users and creators log in through the same /auth/login by phone, and
  // @unique only holds inside one table: a phone or email taken in either
  // table would make one of the two accounts impossible to log in as.
  // On update, the creator itself (exceptId) does not count.
  private async ensurePhoneEmailFree(
    payload: { phone?: string; email?: string },
    exceptId?: number,
  ) {
    const conditions = [
      ...(payload.phone ? [{ phone: payload.phone }] : []),
      ...(payload.email ? [{ email: payload.email }] : []),
    ];
    if (conditions.length === 0) return;

    const [existCreator, existUser] = await Promise.all([
      this.prisma.creator.findFirst({
        where: {
          OR: conditions,
          ...(exceptId ? { NOT: { id: exceptId } } : {}),
        },
        select: { id: true },
      }),
      this.prisma.user.findFirst({
        where: { OR: conditions },
        select: { id: true },
      }),
    ]);

    if (existCreator) {
      throw new ConflictException('Creator already exists');
    }
    if (existUser) {
      throw new ConflictException('Phone or email is already used by a user');
    }
  }
}
