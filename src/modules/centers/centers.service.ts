import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCenterDto } from './dto/create.center.dto.js';

@Injectable()
export class CentersService {
  constructor(private readonly prisma: PrismaService) {}

  async getCenters() {
    const centers = await this.prisma.center.findMany();

    return {
      success: true,
      data: centers,
    };
  }

  async createCenter(payload: CreateCenterDto) {
    let existCenter = await this.prisma.center.findFirst({
      where: {
        name: payload.name,
      },
    });

    if (existCenter) {
      throw new ConflictException('Center already exists with provided name');
    }

    await this.prisma.center.create({
      data: payload,
    });

    return {
      success: true,
      message: 'Center created',
    };
  }
}
