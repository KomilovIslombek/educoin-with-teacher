import { PartialType } from '@nestjs/swagger';
import { CreateRoomDto } from './create.dto.js';

export class UpdateRoomDto extends PartialType(CreateRoomDto) {}
