import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateRoomDto } from './dto/create.dto.js';
import { UpdateRoomDto } from './dto/update.dto.js';
import { Roles } from '../../generated/prisma/enums.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  private async checkBranch(
    user: Pick<JwtPayload, 'branch_id' | 'center_id' | 'role'>,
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
    user: JwtPayload,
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

  async getRoom(branchId: number, roomId: number, user: JwtPayload) {
    await this.checkBranch(user, branchId);
    const room = await this.prisma.room.findFirst({
      where: { id: roomId, branch_id: branchId },
      select: {
        id: true,
        name: true,
        capacity: true,
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return {
      success: true,
      data: room,
    };
  }

  async createRoom(
    payload: CreateRoomDto,
    user: JwtPayload,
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

  async updateRoom(id: number, payload: UpdateRoomDto, user: JwtPayload) {
    const room = await this.findRoomOrThrow(id, user);
    const branchId = payload.branch_id ?? room.branch_id;

    await this.checkBranch(user, branchId);
    if (payload.name !== undefined || payload.branch_id !== undefined) {
      await this.ensureNameAvailable(payload.name ?? room.name, branchId, id);
    }

    await this.prisma.room.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'Room updated successfully',
    };
  }

  async deleteRoom(id: number, user: JwtPayload) {
    await this.findRoomOrThrow(id, user);
    await this.prisma.room.delete({ where: { id } });

    return {
      success: true,
      message: 'Room deleted successfully',
    };
  }

  private async findRoomOrThrow(id: number, user: JwtPayload) {
    const room = await this.prisma.room.findUnique({ where: { id } });
    if (!room) {
      throw new NotFoundException('Room not found');
    }

    await this.checkBranch(user, room.branch_id);
    return room;
  }

  private async ensureNameAvailable(
    name: string,
    branchId: number,
    exceptId?: number,
  ) {
    const existingRoom = await this.prisma.room.findFirst({
      where: {
        name,
        branch_id: branchId,
        ...(exceptId ? { NOT: { id: exceptId } } : {}),
      },
    });

    if (existingRoom) {
      throw new ConflictException('Room already exists');
    }
  }
}
