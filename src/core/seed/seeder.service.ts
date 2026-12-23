import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../database/prisma.service.js';
import argon from 'argon2';

@Injectable()
export class SeederService implements OnModuleInit {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  async onModuleInit() {
    // Real credentials live in .env (git-ignored), never in the public repo.
    const phone = this.config.getOrThrow<string>('SUPERADMIN_PHONE');
    const email = this.config.getOrThrow<string>('SUPERADMIN_EMAIL');
    const password = this.config.getOrThrow<string>('SUPERADMIN_PASSWORD');
    const fullname = this.config.getOrThrow<string>('SUPERADMIN_FULLNAME');
    const birthDate = this.config.getOrThrow<string>('SUPERADMIN_BIRTH_DATE');

    let center = await this.prisma.center.findFirst({
      where: { name: 'Demo' },
    });
    if (!center) {
      center = await this.prisma.center.create({ data: { name: 'Demo' } });
    }

    let branch = await this.prisma.branch.findFirst({
      where: {
        phone,
        center_id: center.id,
      },
    });

    if (!branch) {
      branch = await this.prisma.branch.create({
        data: {
          name: 'Demo branch',
          phone,
          address: 'Demo street',
          center_id: center.id,
        },
      });
    }

    let existUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ phone }, { email }],
      },
    });

    if (existUser) {
      return Logger.log('Superadmin already exists ❌');
    }

    await this.prisma.user.create({
      data: {
        fullname,
        phone,
        email,
        branch_id: branch.id,
        birth_date: new Date(birthDate),
        role: 'superadmin',
        gender: 'male',
        password: await argon.hash(password),
      },
    });

    Logger.log('Superadmin created ✅');
  }
}
