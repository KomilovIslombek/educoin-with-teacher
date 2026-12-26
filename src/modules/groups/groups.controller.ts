import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { GroupsService } from './groups.service.js';
import { CreateGroupDto } from './dto/create.group.dto.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role-guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import { Roles } from '../../generated/prisma/enums.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('groups')
export class GroupsController {
  constructor(private readonly groupService: GroupsService) {}

  @ApiOperation({ summary: Roles.admin })
  @UseGuards(AuthGuard, RoleGuard)
  @RolesGuard(Roles.admin)
  @Post()
  createGroup(
    @Body() payload: CreateGroupDto,
    @Req() req: Request & { user: any },
  ) {
    return this.groupService.createGroup(payload, req['user']);
  }
}
