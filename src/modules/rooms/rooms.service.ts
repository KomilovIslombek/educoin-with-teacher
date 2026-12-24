import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateRoomDto } from './dto/create.dto.js';
import { Roles } from '../../generated/prisma/enums.js';

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  private async checkBranch(
    user: { branch_id: number; center_id: number; role: Roles },
    branch_id: number,
  ) {
    const existBranch = await this.prisma.branch.findFirst({
      where: {
        id: branch_id,
      },
    });

    if (!existBranch) {
      throw new NotFoundException(`Branch not found with this ${branch_id} id`);
    }

    if (user.role == Roles.admin && user.branch_id !== branch_id) {
      throw new ForbiddenException('You do not have access to this branch');
    }

    if (user.role == Roles.creator) {
      const creatorBranch = await this.prisma.branch.findFirst({
        where: { id: branch_id, center_id: user.center_id },
      });

      if (!creatorBranch) {
        throw new ForbiddenException('You do not have access to this branch');
      }
    }
  }

  async getRooms(
    branchId: number,
    user: { branch_id: number; center_id: number; role: Roles },
  ) {
    await this.checkBranch(user, branchId);

    const rooms = await this.prisma.room.findMany({
      where: {
        branch_id: branchId,
        status: 'active',
      },
      select: {
        id: true,
        name: true,
        capacity: true,
      },
      orderBy: { created_at: 'desc' },
    });

    return {
      success: true,
      data: rooms,
    };
  }

  async createRoom(
    payload: CreateRoomDto,
    user: { branch_id: number; center_id: number; role: Roles },
  ) {
    const existBranch = await this.prisma.branch.findFirst({
      where: {
        id: payload.branch_id,
      },
    });

    if (!existBranch) {
      throw new NotFoundException(
        `Branch not found with this ${payload.branch_id} branch_id`,
      );
    }

    await this.checkBranch(user, payload.branch_id);

    const existRoom = await this.prisma.room.findFirst({
      where: {
        name: payload.name,
        branch_id: payload.branch_id,
      },
    });

    if (existRoom) {
      throw new ForbiddenException('Room already exists');
    }

    await this.prisma.room.create({
      data: payload,
    });

    return {
      success: true,
      message: 'Room created successfully',
    };
  }
}
