import { SetMetadata } from '@nestjs/common';
import { Roles } from '../../generated/prisma/enums.js';

export const RolesGuard = (...roles: Roles[]) => SetMetadata('roles', roles);
