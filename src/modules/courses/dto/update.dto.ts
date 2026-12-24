import { PartialType } from '@nestjs/swagger';
import { CreateCourseDto } from './create.dto.js';

export class UpdateCourseDto extends PartialType(CreateCourseDto) {}
