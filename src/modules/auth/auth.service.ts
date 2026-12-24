import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { SendOtpDto } from './dto/send-otp.dto.js';
import { EmailService } from '../../common/email/email.service.js';
import { randomInt } from 'node:crypto';
import { RedisService } from '../../common/redis/redis.service.js';
import { LoginDto } from './dto/login.dto.js';
import { PrismaService } from '../../core/database/prisma.service.js';
import argon from 'argon2';
import { JwtService } from '@nestjs/jwt';

import { Roles } from '../../generated/prisma/enums.js';

@Injectable()
export class AuthService {
  constructor(
    private emailService: EmailService,
    private redisService: RedisService,
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(payload: LoginDto) {
    const account = await this.findAccount(payload.phone);

    if (!account || !(await argon.verify(account.password, payload.password))) {
      throw new UnauthorizedException('Phone or password is wrong');
    }

    const tokenPayload = {
      id: account.id,
      role: account.role,
      center_id: account.center_id,
      branch_id: account.branch_id,
    };

    return {
      success: true,
      message: `${account.role.toUpperCase()} logged in`,
      accessToken: this.jwtService.sign(tokenPayload, {
        secret: process.env.JWT_SECRET,
        expiresIn: '1h',
      }),
      refreshToken: this.jwtService.sign(tokenPayload, {
        secret: process.env.JWT_SECRET,
        expiresIn: '24h',
      }),
    };
  }

  async sendOtp(payload: SendOtpDto) {
    const generatedOtp = randomInt(100000, 1000000);

    // Save first: if Redis fails, the user never receives a code that can't work.
    await this.redisService.set(`otp:${payload.email}`, generatedOtp, 120);
    await this.emailService.sendEmail(payload.email, generatedOtp);

    return {
      success: true,
      message: `Sent otp to given email: ${payload.email}!`,
    };
  }

  // 1) Find account from any table and then привести к общему виду
  private async findAccount(phone: string) {
    const user = await this.prisma.user.findUnique({
      where: { phone },
      include: { branch: { select: { center_id: true } } },
    });
    if (user) {
      return {
        id: user.id,
        password: user.password,
        role: user.role,
        center_id: user.branch.center_id,
        branch_id: user.branch_id,
      };
    }

    const creator = await this.prisma.creator.findUnique({ where: { phone } });
    if (creator) {
      return {
        id: creator.id,
        password: creator.password,
        role: Roles.creator,
        center_id: creator.center_id,
        branch_id: null,
      };
    }

    return null;
  }
}
