import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class ListProductsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'invalid_type' })
  @Min(1, { message: 'out_of_range' })
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'invalid_type' })
  @Min(1, { message: 'out_of_range' })
  @Max(100, { message: 'out_of_range' })
  pageSize: number = 10;

  @IsOptional()
  @IsString({ message: 'invalid_type' })
  @MaxLength(100, { message: 'too_long' })
  search?: string;
}

export class UpcExistsQueryDto {
  @IsString({ message: 'invalid_type' })
  @IsNotEmpty({ message: 'required' })
  @MaxLength(32, { message: 'too_long' })
  upcCode: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'invalid_type' })
  excludeId?: number;
}
