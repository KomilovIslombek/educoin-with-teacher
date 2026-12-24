import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCourseDto } from './dto/create.dto.js';
import { Roles } from '../../generated/prisma/enums.js';
import { JwtPayload } from '../../common/types/jwt-payload.js';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  private async checkBranch(
    user: { branch_id: number; center_id: number; role: Roles },
    branch_id: number,
  ) {
    const existBranch = await this.prisma.branch.findFirst({
      where: {
        id: branch_id,
      },
    });

    if (!existBranch) {
      throw new NotFoundException(`Branch not found with this ${branch_id} id`);
    }

    if (user.role == Roles.admin && user.branch_id !== branch_id) {
      throw new ForbiddenException('You do not have access to this branch');
    }

    if (user.role == Roles.creator) {
      const creatorBranch = await this.prisma.branch.findFirst({
        where: { id: branch_id, center_id: user.center_id },
      });

      if (!creatorBranch) {
        throw new ForbiddenException('You do not have access to this branch');
      }
    }
  }

  // Superadmin sees every center; everyone else only their own.
  //   private scope(user: JwtPayload) {
  //     return user.role === Roles.superadmin ? {} : { branch_id: user.branch_id };
  //   }

  async getCourses(
    branchId: number,
    user: { branch_id: number; center_id: number; role: Roles },
  ) {
    await this.checkBranch(user, branchId);

    const courses = await this.prisma.course.findMany({
      where: {
        branch_id: branchId,
        status: 'active',
      },
      orderBy: { created_at: 'desc' },
    });

    return {
      success: true,
      data: courses,
    };
  }

  async createCourse(
    payload: CreateCourseDto,
    user: { branch_id: number; center_id: number; role: Roles },
  ) {
    await this.checkBranch(user, payload.branch_id);

    const existCourse = await this.prisma.course.findFirst({
      where: {
        name: payload.name,
        branch_id: payload.branch_id,
      },
    });

    if (existCourse) {
      throw new ConflictException('Course already exists');
    }

    await this.prisma.course.create({
      data: payload,
    });

    return {
      success: true,
      message: 'Course created successfully',
    };
  }
}
