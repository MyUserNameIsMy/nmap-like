import { ApiProperty } from '@nestjs/swagger';
import { Category, Entity } from '@prisma/client';

// Base representation to avoid circular dependencies in Swagger
class BaseEntityResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  details: string;

  @ApiProperty()
  logs: string;

  @ApiProperty()
  link: string;

  @ApiProperty()
  categoryId: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class EntityResponseDto extends BaseEntityResponseDto {
  @ApiProperty({ type: () => [BaseEntityResponseDto] })
  parents: BaseEntityResponseDto[];

  @ApiProperty({ type: () => [BaseEntityResponseDto] })
  children: BaseEntityResponseDto[];
}

export class PaginatedEntityResponseDto {
  @ApiProperty({ type: [EntityResponseDto] })
  data: (Entity & { parents: Entity[]; children: Entity[] })[];

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;
}
