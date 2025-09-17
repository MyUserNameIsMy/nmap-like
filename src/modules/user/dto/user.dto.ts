import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import {
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateUserProfileDto {
  @ApiProperty({
    description: 'The first name of the user',
    example: 'John',
  })
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @ApiProperty({
    description: 'The last name of the user',
    example: 'Doe',
  })
  @IsString()
  @IsNotEmpty()
  last_name: string;

  @ApiProperty({
    description: 'The date of birth of the user',
    example: '1990-01-01',
    type: String,
    format: 'date',
  })
  @Type(() => Date)
  @IsDate()
  date_of_birth: Date;

  @ApiProperty({
    description: 'The profile photo URL of the user',
    example: 'https://example.com/photo.jpg',
  })
  @IsUrl()
  @IsOptional()
  photo_url: string;

  @ApiProperty({
    description: 'The unique Telegram ID of the user',
    example: '123456789',
  })
  @IsString()
  @IsNotEmpty()
  telegram_id: string;
}

export class UpdateUserProfileDto extends PartialType(
  OmitType(CreateUserProfileDto, ['telegram_id']),
) {}
