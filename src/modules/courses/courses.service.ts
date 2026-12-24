import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCourseDto } from './dto/create.dto.js';
import { UpdateCourseDto } from './dto/update.dto.js';
import { Roles } from '../../generated/prisma/enums.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  private async checkBranch(
    user: Pick<JwtPayload, 'branch_id' | 'center_id' | 'role'>,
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
    user: JwtPayload,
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

  async getCourse(branchId: number, courseId: number, user: JwtPayload) {
    await this.checkBranch(user, branchId);
    const course = await this.prisma.course.findFirst({
      where: { id: courseId, branch_id: branchId },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return {
      success: true,
      data: course,
    };
  }

  async createCourse(
    payload: CreateCourseDto,
    user: JwtPayload,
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

  async updateCourse(
    id: number,
    payload: UpdateCourseDto,
    user: JwtPayload,
  ) {
    const course = await this.findCourseOrThrow(id, user);
    const branchId = payload.branch_id ?? course.branch_id;

    await this.checkBranch(user, branchId);
    if (payload.name !== undefined || payload.branch_id !== undefined) {
      await this.ensureNameAvailable(payload.name ?? course.name, branchId, id);
    }

    await this.prisma.course.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'Course updated successfully',
    };
  }

  async deleteCourse(id: number, user: JwtPayload) {
    await this.findCourseOrThrow(id, user);
    await this.prisma.course.delete({ where: { id } });

    return {
      success: true,
      message: 'Course deleted successfully',
    };
  }

  private async findCourseOrThrow(id: number, user: JwtPayload) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    await this.checkBranch(user, course.branch_id);
    return course;
  }

  private async ensureNameAvailable(
    name: string,
    branchId: number,
    exceptId?: number,
  ) {
    const existingCourse = await this.prisma.course.findFirst({
      where: {
        name,
        branch_id: branchId,
        ...(exceptId ? { NOT: { id: exceptId } } : {}),
      },
    });

    if (existingCourse) {
      throw new ConflictException('Course already exists');
    }
  }
}
