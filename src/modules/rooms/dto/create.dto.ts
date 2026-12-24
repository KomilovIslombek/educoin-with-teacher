import { IsNumber, IsString } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  name: string;

  @IsNumber()
  branch_id: number;

  @IsNumber()
  capacity: number;
}
