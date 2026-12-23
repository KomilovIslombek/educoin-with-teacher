import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CentersService } from './centers.service.js';
import { CreateCenterDto } from './dto/create.center.dto.js';
import { UpdateCenterDto } from './dto/update.center.dto.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import { CurrentUser } from '../../common/decorators/current-user.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';
import { Roles } from '../../generated/prisma/enums.js';

@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@Controller('centers')
export class CentersController {
  constructor(private readonly centerService: CentersService) {}

  @ApiOperation({
    summary: `${Roles.superadmin}: all centers; ${Roles.creator}, ${Roles.admin}: own center`,
  })
  @RolesGuard(Roles.superadmin, Roles.creator, Roles.admin)
  @Get()
  getCenters(@CurrentUser() user: JwtPayload) {
    return this.centerService.getCenters(user);
  }

  @ApiOperation({
    summary: `${Roles.superadmin}: any center; ${Roles.creator}, ${Roles.admin}: own center`,
  })
  @RolesGuard(Roles.superadmin, Roles.creator, Roles.admin)
  @Get(':id')
  getOneCenter(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.centerService.getOneCenter(id, user);
  }

  @ApiOperation({ summary: Roles.superadmin })
  @RolesGuard(Roles.superadmin)
  @Post()
  createCenter(@Body() payload: CreateCenterDto) {
    return this.centerService.createCenter(payload);
  }

  @ApiOperation({
    summary: `${Roles.superadmin}: any center; ${Roles.creator}: own center`,
  })
  @RolesGuard(Roles.superadmin, Roles.creator)
  @Patch(':id')
  updateCenter(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateCenterDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.centerService.updateCenter(id, payload, user);
  }

  @ApiOperation({ summary: Roles.superadmin })
  @RolesGuard(Roles.superadmin)
  @Delete(':id')
  deleteCenter(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.centerService.deleteCenter(id, user);
  }
}
