import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { BranchesService } from './branches.service.js';
import { CreateBranchDto } from './dto/create.dto.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../generated/prisma/enums.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import type { Request } from 'express';

@ApiBearerAuth()
@Controller('branches')
export class BranchesController {
  constructor(private branchService: BranchesService) {}

  @ApiOperation({ summary: `${Roles.creator}, ${Roles.admin}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.creator, Roles.admin)
  @Get('my')
  getMyBranches(
    @Req()
    req: Request & {
      user: Parameters<BranchesService['createBranch']>[1];
    },
  ) {
    return this.branchService.getMyBranches(req['user']);
  }

  @ApiOperation({ summary: `${Roles.creator}, ${Roles.admin}` })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.creator, Roles.admin)
  @Post()
  createBranch(
    @Body() payload: CreateBranchDto,
    @Req()
    req: Request & {
      user: Parameters<BranchesService['createBranch']>[1];
    },
  ) {
    return this.branchService.createBranch(payload, req['user']);
  }
}
