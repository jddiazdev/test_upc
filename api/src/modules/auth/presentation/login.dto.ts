import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @IsString({ message: 'invalid_type' })
  @IsNotEmpty({ message: 'required' })
  @MaxLength(120, { message: 'too_long' })
  username: string;

  @IsString({ message: 'invalid_type' })
  @IsNotEmpty({ message: 'required' })
  @MaxLength(200, { message: 'too_long' })
  password: string;
}
