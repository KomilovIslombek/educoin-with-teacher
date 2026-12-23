import {
  IsNumber,
  IsPhoneNumber,
  IsPositive,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateBranchDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsPhoneNumber('UZ')
  phone: string;

  @IsString()
  address: string;

  @IsNumber()
  @IsPositive()
  center_id: number;
}
