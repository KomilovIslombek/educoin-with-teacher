import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CentersService } from './centers.service.js';
import { CreateCenterDto } from './dto/create.center.dto.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import { Roles } from '../../generated/prisma/enums.js';

@ApiBearerAuth()
@Controller('centers')
export class CentersController {
  constructor(private readonly centerService: CentersService) {}

  @ApiOperation({ summary: `${Roles.superadmin} ` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.superadmin)
  @Get('all')
  getCenters() {
    return this.centerService.getCenters();
  }

  @ApiOperation({ summary: Roles.superadmin })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.superadmin)
  @Post()
  createCenter(@Body() payload: CreateCenterDto) {
    return this.centerService.createCenter(payload);
  }
}
