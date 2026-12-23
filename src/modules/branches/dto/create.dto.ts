import { IsPhoneNumber, IsString, MinLength } from 'class-validator';

// No center_id here: the branch always goes to the caller's own center,
// taken from the token, so a client cannot create branches in someone else's.
export class CreateBranchDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsPhoneNumber('UZ')
  phone: string;

  @IsString()
  address: string;
}
