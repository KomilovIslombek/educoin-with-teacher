import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { Request } from 'express';
import { TeachersService } from './teachers.service.js';
import { CreateTeacherDto } from './dto/create.teacher.dto.js';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
} from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import { Gender, Roles } from '../../generated/prisma/enums.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

@ApiBearerAuth()
@Controller('teachers')
export class TeachersController {
  constructor(private teacherService: TeachersService) {}

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Get()
  getTeachers() {
    return this.teacherService.getTeachers();
  }

  @ApiOperation({ summary: `${Roles.admin}` })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        fullname: { type: 'string', example: 'Lucia' },
        phone: { type: 'string', example: '+998901234567' },
        email: { type: 'string', example: 'lucia@gmail.com' },
        role: {
          type: 'string',
          enum: Object.values(Roles),
          example: Roles.teacher,
        },
        birth_date: { type: 'string', example: '2004-11-18' },
        gender: {
          type: 'string',
          enum: Object.values(Gender),
          example: Gender.female,
        },
        password: { type: 'string', example: '1234567' },
        photo: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin)
  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: join(process.cwd(), 'src', 'uploads'),
        filename: (req, file, cb) => {
          console.log(file);
          const fileName = Date.now() + extname(file.originalname);
          cb(null, fileName);
        },
      }),
    }),
  )
  createTeacher(
    @Body() payload: CreateTeacherDto,
    @Req() req: Request & { user: any },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    // console.log(file);
    return this.teacherService.createTeacher(
      payload,
      req['user'],
      file?.filename,
    );
  }
}
