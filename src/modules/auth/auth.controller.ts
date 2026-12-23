import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SendOtpDto } from './dto/send-otp.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../generated/prisma/enums.js';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @ApiOperation({ summary: `User, ${Roles.creator}` })
  @Post('login')
  login(@Body() payload: LoginDto) {
    return this.authService.login(payload);
  }

  @Post('send-otp')
  sendOtp(@Body() payload: SendOtpDto) {
    return this.authService.sendOtp(payload);
  }
}
