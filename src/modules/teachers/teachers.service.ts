import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateTeacherDto } from './dto/create.teacher.dto.js';

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) {}

  async createTeacher(
    payload: CreateTeacherDto,
    user: { center_id: number; branch_id: number },
  ) {
    const existUser = this.prisma.user.findFirst({
      where: {
        phone: payload.phone,
      },
    });

    await this.prisma.user.create({
      data: payload,
    });
  }
}
