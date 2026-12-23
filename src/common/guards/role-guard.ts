import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from '../../generated/prisma/enums.js';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Roles can be set on the method or on the whole controller; the method wins.
    const roles = this.reflector.getAllAndOverride<Roles[] | undefined>(
      'roles',
      [context.getHandler(), context.getClass()],
    );

    // No @RolesGuard(...) on this route: any logged-in account may pass.
    if (!roles || roles.length === 0) {
      return true;
    }

    const req = context.switchToHttp().getRequest();

    // req.user is set by AuthGuard; without it we don't know who is calling.
    if (!req.user) {
      throw new UnauthorizedException('Token not provided');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenException('You do not have permission for this action');
    }

    return true;
  }
}
