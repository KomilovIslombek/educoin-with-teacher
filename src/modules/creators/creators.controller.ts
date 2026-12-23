import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CreatorsService } from './creators.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../generated/prisma/enums.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';

@ApiBearerAuth()
@Controller('creators')
export class CreatorsController {
  constructor(private creatorService: CreatorsService) {}

  @ApiOperation({ summary: Roles.superadmin })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.superadmin)
  @Get('all')
  getAllCreators() {
    return this.creatorService.getAllCreators();
  }

  @ApiOperation({ summary: Roles.superadmin })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.superadmin)
  @Post()
  createCreator(@Body() payload: CreateCreatorDto) {
    return this.creatorService.createCreator(payload);
  }
}
