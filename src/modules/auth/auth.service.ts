import { Injectable } from '@nestjs/common';
import { SendOtpDto } from './dto/send-otp.dto.js';
import { EmailService } from '../../common/email/email.service.js';
import { randomInt } from 'node:crypto';
import { RedisService } from '../../common/redis/redis.service.js';

@Injectable()
export class AuthService {
  constructor(
    private emailService: EmailService,
    private redisService: RedisService,
  ) {}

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
}
