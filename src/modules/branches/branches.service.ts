import { ConflictException, Injectable } from '@nestjs/common';
import { CreateBranchDto } from './dto/create.dto.js';
import { PrismaService } from '../../core/database/prisma.service.js';

@Injectable()
export class BranchesService {
  constructor(private prisma: PrismaService) {}

  async getMyBranches(user: { center_id: number }) {
    let branches = await this.prisma.branch.findMany({
      where: { center_id: user.center_id },
    });

    return {
      success: true,
      data: branches,
    };
  }

  async createBranch(payload: CreateBranchDto, user: { center_id: number }) {
    const branch = await this.prisma.branch.findFirst({
      where: {
        OR: [{ phone: payload.phone }, { name: payload.name }],
      },
    });

    if (branch) {
      throw new ConflictException('Branch already exists');
    }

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
}
