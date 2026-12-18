import { IsString, MinLength } from 'class-validator';

export class CreateCenterDto {
  @IsString()
  @MinLength(3)
  name: string;
}
