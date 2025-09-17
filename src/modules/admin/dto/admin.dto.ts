import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { RoleEnum } from '@prisma/client';

export class CreateAdminProfileDto {
  @ApiProperty({
    description: 'The email address of the admin (must be unique)',
    example: 'admin@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description:
      'The password for the admin account (must be at least 8 characters)',
    example: 'strongpassword123',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    description: 'Password confirmation (must match the password)',
    example: 'strongpassword123',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  @IsNotEmpty()
  confirm_password: string;

  @ApiProperty({
    description: 'The first name of the admin',
    example: 'John',
  })
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @ApiProperty({
    description: 'The last name of the admin',
    example: 'Doe',
  })
  @IsString()
  @IsNotEmpty()
  last_name: string;

  @ApiProperty({
    description: 'Optional profile photo URL for the admin',
    example: 'https://example.com/photo.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  photo_url?: string;

  @ApiProperty({
    description: 'Role of the admin (defaults to ADMIN)',
    example: 'ADMIN',
    enum: RoleEnum,
    required: false,
    default: RoleEnum.ADMIN,
  })
  @IsEnum(RoleEnum)
  @IsOptional()
  role: RoleEnum = RoleEnum.ADMIN;
}

export class UpdateAdminProfileDto extends PartialType(
  OmitType(CreateAdminProfileDto, ['email', 'role']),
) {}
