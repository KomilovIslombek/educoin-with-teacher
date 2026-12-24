import { IsDecimal, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  name: string;

  @IsNumber()
  branch_id: number;

  @IsNumber()
  duration_hours: number;

  @IsNumber()
  duration_month: number;

  @IsDecimal()
  price: number;

  @IsString()
  @IsOptional()
  description?: string;
}
