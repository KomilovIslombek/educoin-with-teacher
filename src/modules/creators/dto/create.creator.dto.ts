import {
  IsEmail,
  IsNumber,
  IsPhoneNumber,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateCreatorDto {
  @IsString()
  fullname: string;

  @IsPhoneNumber('UZ')
  phone: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsNumber()
  center_id: number;

  @IsNumber()
  otp: number;
}
