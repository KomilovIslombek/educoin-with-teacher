import { Roles } from '../../generated/prisma/enums.js';

// What AuthService.login puts into the token and AuthGuard puts on req.user.
export type JwtPayload = {
  id: number;
  role: Roles;
  center_id: number;
  branch_id: number | null;
};
