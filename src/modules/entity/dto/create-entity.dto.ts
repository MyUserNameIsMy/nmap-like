import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
} from 'class-validator';

export class CreateEntityDto {
  @ApiProperty({ description: 'Name of the entity', example: 'My Entity' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Details about the entity',
    example: 'Some details here',
  })
  @IsString()
  @IsNotEmpty()
  details: string;

  @ApiProperty({
    description: 'Logs related to the entity',
    example: 'Initial log',
  })
  @IsString()
  @IsNotEmpty()
  logs: string;

  @ApiProperty({
    description: 'A URL link related to the entity',
    example: 'https://www.example.com/product/123',
  })
  @IsUrl()
  @IsNotEmpty()
  link: string;

  @ApiProperty({ description: 'ID of the category this entity belongs to' })
  @IsUUID()
  categoryId: string;

  @ApiProperty({
    description: 'Array of parent entity IDs',
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  parentIds?: string[];
}
