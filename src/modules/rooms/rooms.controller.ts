import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RoomsService } from './rooms.service.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CreateRoomDto } from './dto/create.dto.js';
import { Roles } from '../../generated/prisma/enums.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import type { Request } from 'express';

@ApiBearerAuth()
@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomService: RoomsService) {}

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Get(':branchId')
  getRooms(
    @Param('branchId', ParseIntPipe) branchId: number,
    @Req()
    req: Request,
  ) {
    const user = (
      req as typeof req & {
        user: Parameters<RoomsService['getRooms']>[1];
      }
    ).user;
    return this.roomService.getRooms(branchId, user);
  }

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Post()
  createRoom(
    @Body() payload: CreateRoomDto,
    @Req()
    req: Request,
  ) {
    const user = (
      req as typeof req & {
        user: Parameters<RoomsService['createRoom']>[1];
      }
    ).user;
    return this.roomService.createRoom(payload, user);
  }
}
