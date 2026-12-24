import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CoursesService } from './courses.service.js';
import { CreateCourseDto } from './dto/create.dto.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../generated/prisma/enums.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';
import { CurrentUser } from '../../common/decorators/current-user.js';
import { UpdateCourseDto } from './dto/update.dto.js';

@ApiBearerAuth()
@Controller('courses')
export class CoursesController {
  constructor(private readonly courseService: CoursesService) {}

  @ApiOperation({
    summary: `${Roles.superadmin}: all courses; ${Roles.creator}, ${Roles.admin}: own course`,
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Get(':branchId')
  getCourses(
    @Param('branchId', ParseIntPipe) branchId: number,
    @Req()
    req: Request & {
      user: Parameters<CoursesService['createCourse']>[1];
    },
  ) {
    return this.courseService.getCourses(branchId, req['user']);
  }

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Get(':branchId/:courseId')
  getCourse(
    @Param('branchId', ParseIntPipe) branchId: number,
    @Param('courseId', ParseIntPipe) courseId: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.courseService.getCourse(branchId, courseId, user);
  }

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Post()
  createCourse(
    @Body() payload: CreateCourseDto,
    @Req()
    req: Request & {
      user: Parameters<CoursesService['createCourse']>[1];
    },
  ) {
    return this.courseService.createCourse(payload, req.user);
  }

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Patch(':id')
  updateCourse(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateCourseDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.courseService.updateCourse(id, payload, user);
  }

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Delete(':id')
  deleteCourse(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.courseService.deleteCourse(id, user);
  }
}
