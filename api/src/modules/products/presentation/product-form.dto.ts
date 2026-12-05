import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class ProductFormDto {
  @IsString({ message: 'invalid_type' })
  @IsNotEmpty({ message: 'required' })
  @Matches(/^[0-9]{12}$/, { message: 'invalid_upc_code' })
  upcCode: string;

  @IsString({ message: 'invalid_type' })
  @IsNotEmpty({ message: 'required' })
  @MaxLength(255, { message: 'too_long' })
  upcDescription: string;

  @IsString({ message: 'invalid_type' })
  @IsNotEmpty({ message: 'required' })
  @MaxLength(32, { message: 'too_long' })
  categoryCode: string;

  @IsString({ message: 'invalid_type' })
  @IsNotEmpty({ message: 'required' })
  @MaxLength(32, { message: 'too_long' })
  subCategoryCode: string;
}
