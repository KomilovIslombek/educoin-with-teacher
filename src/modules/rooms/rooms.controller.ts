import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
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
import { CurrentUser } from '../../common/decorators/current-user.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';
import { UpdateRoomDto } from './dto/update.dto.js';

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
  @Get(':branchId/:roomId')
  getRoom(
    @Param('branchId', ParseIntPipe) branchId: number,
    @Param('roomId', ParseIntPipe) roomId: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.roomService.getRoom(branchId, roomId, user);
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

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Patch(':id')
  updateRoom(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateRoomDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.roomService.updateRoom(id, payload, user);
  }

  @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin, Roles.creator)
  @Delete(':id')
  deleteRoom(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.roomService.deleteRoom(id, user);
  }
}
