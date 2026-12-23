import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBranchDto } from './dto/create.dto.js';
import { UpdateBranchDto } from './dto/update.dto.js';
import { PrismaService } from '../../core/database/prisma.service.js';
import { Roles } from '../../generated/prisma/enums.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';

@Injectable()
export class BranchesService {
  constructor(private prisma: PrismaService) {}

  // Superadmin sees every center; everyone else only their own.
  private scope(user: JwtPayload) {
    return user.role === Roles.superadmin ? {} : { center_id: user.center_id };
  }

  async getAllBranches(user: JwtPayload) {
    const branches = await this.prisma.branch.findMany({
      where: this.scope(user),
      orderBy: { created_at: 'desc' },
    });

    return {
      success: true,
      data: branches,
    };
  }

  async getOneBranch(id: number, user: JwtPayload) {
    return {
      success: true,
      data: await this.findBranchOrThrow(id, user),
    };
  }

  async createBranch(payload: CreateBranchDto, user: JwtPayload) {
    await this.ensureUnique(payload);

    await this.prisma.branch.create({
      data: {
        name: payload.name,
        phone: payload.phone,
        address: payload.address,
        center_id: user.center_id,
      },
    });

    return {
      success: true,
      message: 'Branch created',
    };
  }

  async updateBranch(id: number, payload: UpdateBranchDto, user: JwtPayload) {
    await this.findBranchOrThrow(id, user);
    await this.ensureUnique(payload, id);

    await this.prisma.branch.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'Branch updated',
    };
  }

  async deleteBranch(id: number, user: JwtPayload) {
    await this.findBranchOrThrow(id, user);

    // users.branch_id is a required foreign key: the database refuses to
    // delete a branch that still has users, so say so clearly first.
    const usersCount = await this.prisma.user.count({
      where: { branch_id: id },
    });
    if (usersCount > 0) {
      throw new ConflictException(
        `Branch has ${usersCount} user(s): move or delete them first`,
      );
    }

    await this.prisma.branch.delete({ where: { id } });

    return {
      success: true,
      message: 'Branch deleted',
    };
  }

  // A branch of another center answers 404, not 403, so a caller cannot
  // find out which ids exist in other centers.
  private async findBranchOrThrow(id: number, user: JwtPayload) {
    const branch = await this.prisma.branch.findFirst({
      where: { id, ...this.scope(user) },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    return branch;
  }

  // name and phone are @unique across all branches. On update, the branch
  // itself (exceptId) does not count as a duplicate.
  private async ensureUnique(
    payload: { name?: string; phone?: string },
    exceptId?: number,
  ) {
    const conditions = [
      ...(payload.name ? [{ name: payload.name }] : []),
      ...(payload.phone ? [{ phone: payload.phone }] : []),
    ];
    if (conditions.length === 0) return;

    const existBranch = await this.prisma.branch.findFirst({
      where: {
        OR: conditions,
        ...(exceptId ? { NOT: { id: exceptId } } : {}),
      },
    });

    if (existBranch) {
      throw new ConflictException('Branch with this name or phone already exists');
    }
  }
}
