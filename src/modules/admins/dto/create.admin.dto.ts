import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsNumber,
  IsPhoneNumber,
  IsString,
} from 'class-validator';
import { Gender, Roles } from '../../../generated/prisma/enums.js';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateAdminDto {
  @ApiProperty({ example: 'Lucia' })
  @IsString()
  fullname: string;

  @ApiProperty({ example: '+998901234567' })
  @IsPhoneNumber('UZ')
  phone: string;

  @ApiProperty({ example: 'lucia@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: Roles.teacher })
  @IsEnum(Roles)
  role: Roles;

  @ApiProperty({ example: '2004-11-18' })
  @IsDateString()
  birth_date: string;

  @ApiProperty({ example: Gender.female })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: '1234567' })
  @IsString()
  password: string;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsNumber()
  branch_id: number;
}
