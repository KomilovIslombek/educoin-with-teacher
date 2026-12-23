import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateCreatorDto } from './create.creator.dto.js';

// Like sign-up without the OTP, every field optional.
// center_id can only be changed by a superadmin (checked in the service).
export class UpdateCreatorDto extends PartialType(
  OmitType(CreateCreatorDto, ['otp'] as const),
) {}
