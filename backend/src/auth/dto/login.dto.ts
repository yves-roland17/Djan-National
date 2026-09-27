import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'admin@boutique.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'mot-de-passe-admin', minLength: 6, writeOnly: true })
  @IsString()
  @MinLength(6)
  password: string;
}
