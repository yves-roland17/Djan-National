import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'T-shirt imprimé' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Coton 100 %, coupe régulière' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 5000, minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: 20, minimum: 0, default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    format: 'uuid',
    example: 'd9428888-122b-11e1-b85c-61cd3cbb3210',
  })
  @IsUUID()
  categoryId: string;
}
