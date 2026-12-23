import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCenterDto } from './dto/create.center.dto.js';
import { UpdateCenterDto } from './dto/update.center.dto.js';
import { Roles } from '../../generated/prisma/enums.js';
import type { JwtPayload } from '../../common/types/jwt-payload.js';

@Injectable()
export class CentersService {
  constructor(private readonly prisma: PrismaService) {}

  // Superadmin sees every center; everyone else only their own.
  private scope(user: JwtPayload) {
    return user.role === Roles.superadmin ? {} : { id: user.center_id };
  }

  async getCenters(user: JwtPayload) {
    const centers = await this.prisma.center.findMany({
      where: this.scope(user),
      orderBy: { created_at: 'desc' },
    });

    return {
      success: true,
      data: centers,
    };
  }

  async getOneCenter(id: number, user: JwtPayload) {
    await this.findCenterOrThrow(id, user);

    const center = await this.prisma.center.findUnique({
      where: { id },
      include: { _count: { select: { branches: true, creators: true } } },
    });

    return {
      success: true,
      data: center,
    };
  }

  async createCenter(payload: CreateCenterDto) {
    await this.ensureNameFree(payload.name);

    await this.prisma.center.create({
      data: payload,
    });

    return {
      success: true,
      message: 'Center created',
    };
  }

  async updateCenter(id: number, payload: UpdateCenterDto, user: JwtPayload) {
    await this.findCenterOrThrow(id, user);
    if (payload.name) {
      await this.ensureNameFree(payload.name, id);
    }

    await this.prisma.center.update({
      where: { id },
      data: payload,
    });

    return {
      success: true,
      message: 'Center updated',
    };
  }

  async deleteCenter(id: number, user: JwtPayload) {
    await this.findCenterOrThrow(id, user);

    // branches and creators point at the center with required foreign keys:
    // the database refuses the delete while any of them exist.
    const [branches, creators] = await Promise.all([
      this.prisma.branch.count({ where: { center_id: id } }),
      this.prisma.creator.count({ where: { center_id: id } }),
    ]);
    if (branches > 0 || creators > 0) {
      throw new ConflictException(
        `Center has ${branches} branch(es) and ${creators} creator(s): delete them first`,
      );
    }

    await this.prisma.center.delete({ where: { id } });

    return {
      success: true,
      message: 'Center deleted',
    };
  }

  // Another center answers 404, not 403, so ids of other centers stay hidden.
  private async findCenterOrThrow(id: number, user: JwtPayload) {
    const center = await this.prisma.center.findFirst({
      where: { AND: [{ id }, this.scope(user)] },
    });

    if (!center) {
      throw new NotFoundException('Center not found');
    }

    return center;
  }

  private async ensureNameFree(name: string, exceptId?: number) {
    const existCenter = await this.prisma.center.findFirst({
      where: { name, ...(exceptId ? { NOT: { id: exceptId } } : {}) },
    });

    if (existCenter) {
      throw new ConflictException('Center already exists with provided name');
    }
  }
}
