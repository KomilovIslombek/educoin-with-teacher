import { ApiProperty } from '@nestjs/swagger';
import { IsPhoneNumber, IsString, Min, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: '+998901234567' })
  @IsPhoneNumber('UZ')
  phone: string;

  @ApiProperty({ example: 'Secret123' })
  @IsString()
  @MinLength(6)
  password: string;
}
