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
import { CreatorsService } from './creators.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';
import { UpdateCreatorDto } from './dto/update.creator.dto.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import { CurrentUser } from '../../common/decorators/current-user.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';
import { Roles } from '../../generated/prisma/enums.js';

@ApiBearerAuth()
@UseGuards(AuthGuard, RoleGuard)
@Controller('creators')
export class CreatorsController {
  constructor(private creatorService: CreatorsService) {}

  @ApiOperation({
    summary: `${Roles.superadmin}: all creators; ${Roles.creator}: own center`,
  })
  @RolesGuard(Roles.superadmin, Roles.creator)
  @Get()
  getAllCreators(@CurrentUser() user: JwtPayload) {
    return this.creatorService.getAllCreators(user);
  }

  @ApiOperation({
    summary: `${Roles.superadmin}: any creator; ${Roles.creator}: own center`,
  })
  @RolesGuard(Roles.superadmin, Roles.creator)
  @Get(':id')
  getOneCreator(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.creatorService.getOneCreator(id, user);
  }

  @ApiOperation({ summary: Roles.superadmin })
  @RolesGuard(Roles.superadmin)
  @Post()
  createCreator(@Body() payload: CreateCreatorDto) {
    return this.creatorService.createCreator(payload);
  }

  @ApiOperation({
    summary: `${Roles.superadmin}: any creator; ${Roles.creator}: only themself`,
  })
  @RolesGuard(Roles.superadmin, Roles.creator)
  @Patch(':id')
  updateCreator(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateCreatorDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.creatorService.updateCreator(id, payload, user);
  }

  @ApiOperation({ summary: Roles.superadmin })
  @RolesGuard(Roles.superadmin)
  @Delete(':id')
  deleteCreator(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.creatorService.deleteCreator(id, user);
  }
}
