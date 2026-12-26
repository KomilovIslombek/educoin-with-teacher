import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateTeacherDto } from './dto/create.teacher.dto.js';
import argon from 'argon2';
import { Roles } from '../../generated/prisma/enums.js';
import { JwtPayload } from '../../common/types/jwt-payload.js';

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) {}

  // private async checkBranch(
  //   user: Pick<JwtPayload, 'branch_id' | 'center_id' | 'role'>,
  //   branch_id: number,
  // ) {
  //   const existBranch = await this.prisma.branch.findFirst({
  //     where: {
  //       id: branch_id,
  //     },
  //   });

  //   if (!existBranch) {
  //     throw new NotFoundException(`Branch not found with this ${branch_id} id`);
  //   }

  //   if (user.role == Roles.admin && user.branch_id !== branch_id) {
  //     throw new ForbiddenException('You do not have access to this branch');
  //   }

  //   if (user.role == Roles.creator) {
  //     const creatorBranch = await this.prisma.branch.findFirst({
  //       where: { id: branch_id, center_id: user.center_id },
  //     });

  //     if (!creatorBranch) {
  //       throw new ForbiddenException('You do not have access to this branch');
  //     }
  //   }
  // }

  async getTeachers() {
    const teachers = await this.prisma.user.findMany({
      where: {
        role: Roles.teacher,
      },
    });

    return {
      success: true,
      data: teachers,
    };
  }

  async createTeacher(
    payload: CreateTeacherDto,
    user: { center_id: number; branch_id: number },
    filename?: string,
  ) {
    // Users and creators log in through the same /auth/login by phone, and
    // @unique only holds inside one table, so check both tables.
    const conditions = [{ phone: payload.phone }, { email: payload.email }];
    const [existUser, existCreator] = await Promise.all([
      this.prisma.user.findFirst({
        where: { OR: conditions },
        select: { id: true },
      }),
      this.prisma.creator.findFirst({
        where: { OR: conditions },
        select: { id: true },
      }),
    ]);

    if (existUser || existCreator) {
      throw new ConflictException('Phone or email is already in use');
    }

    await this.prisma.user.create({
      data: {
        fullname: payload.fullname,
        phone: payload.phone,
        email: payload.email,
        role: payload.role,
        birth_date: new Date(payload.birth_date),
        gender: payload.gender,
        password: await argon.hash(payload.password),
        photo: filename ?? null,
        branch_id: user.branch_id,
      },
    });

    return {
      success: true,
      message: 'Teacher created successfully',
    };
  }
}
