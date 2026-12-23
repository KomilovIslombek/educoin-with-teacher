import { PartialType } from '@nestjs/swagger';
import { CreateBranchDto } from './create.dto.js';

// Same fields as create, all optional: send only what changes.
export class UpdateBranchDto extends PartialType(CreateBranchDto) {}
