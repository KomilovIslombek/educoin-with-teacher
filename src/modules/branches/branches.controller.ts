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
import { BranchesService } from './branches.service.js';
import { CreateBranchDto } from './dto/create.dto.js';
import { UpdateBranchDto } from './dto/update.dto.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import { CurrentUser } from '../../common/decorators/current-user.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';
import { Roles } from '../../generated/prisma/enums.js';

@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@Controller('branches')
export class BranchesController {
  constructor(private branchService: BranchesService) {}

  @ApiOperation({
    summary: `${Roles.superadmin}: all branches; ${Roles.creator}, ${Roles.admin}: own center`,
  })
  @RolesGuard(Roles.superadmin, Roles.creator, Roles.admin)
  @Get()
  getAllBranches(@CurrentUser() user: JwtPayload) {
    return this.branchService.getAllBranches(user);
  }

  @ApiOperation({
    summary: `${Roles.superadmin}: any branch; ${Roles.creator}, ${Roles.admin}: own center`,
  })
  @RolesGuard(Roles.superadmin, Roles.creator, Roles.admin)
  @Get(':id')
  getOneBranch(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.branchService.getOneBranch(id, user);
  }

  @ApiOperation({ summary: `${Roles.creator}, ${Roles.admin}: in own center` })
  @RolesGuard(Roles.creator, Roles.admin)
  @Post()
  createBranch(
    @Body() payload: CreateBranchDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.branchService.createBranch(payload, user);
  }

  @ApiOperation({ summary: `${Roles.creator}, ${Roles.admin}: own center` })
  @RolesGuard(Roles.creator, Roles.admin)
  @Patch(':id')
  updateBranch(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateBranchDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.branchService.updateBranch(id, payload, user);
  }

  @ApiOperation({ summary: `${Roles.creator}, ${Roles.admin}: own center` })
  @RolesGuard(Roles.creator, Roles.admin)
  @Delete(':id')
  deleteBranch(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.branchService.deleteBranch(id, user);
  }
}
