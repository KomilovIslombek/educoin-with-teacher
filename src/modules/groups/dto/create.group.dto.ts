import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsString,
} from 'class-validator';
import { WeekDays } from '../../../generated/prisma/enums.js';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGroupDto {
  @IsString()
  name: string;

  @IsNumber()
  course_id: number;

  @IsNumber()
  room_id: number;

  //   @ApiProperty({
  //     enum: WeekDays,
  //     isArray: true,
  //     example: ['monday', 'wednesday', 'friday'],
  //   })
  @IsArray()
  @IsEnum(WeekDays, { each: true })
  week_days: WeekDays[];

  @IsString()
  start_time: string;

  @IsDateString()
  start_date: string;
}
