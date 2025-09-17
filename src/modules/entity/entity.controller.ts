import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { EntityService } from './entity.service';
import { CreateEntityDto } from './dto/create-entity.dto';
import { UpdateEntityDto } from './dto/update-entity.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PaginationDto } from '../../shared/dto/pagination.dto';
import {
  EntityResponseDto,
  PaginatedEntityResponseDto,
} from './dto/entity-response.dto';
import { QueryEntityDto } from '@/modules/entity/dto/query-entity.dto';

@ApiTags('Entity')
@Controller('entity')
export class EntityController {
  constructor(private readonly entityService: EntityService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new entity' })
  @ApiResponse({
    status: 201,
    description: 'Entity created successfully.',
    type: EntityResponseDto,
  })
  create(@Body() createEntityDto: CreateEntityDto) {
    return this.entityService.create(createEntityDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all entities with pagination' })
  @ApiResponse({
    status: 200,
    description: 'A paginated list of entities.',
    type: PaginatedEntityResponseDto,
  })
  findAll(@Query() queryDto: QueryEntityDto) {
    return this.entityService.findAll(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single entity by its ID' })
  @ApiResponse({
    status: 200,
    description: 'The found entity.',
    type: EntityResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Entity not found.' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.entityService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an entity' })
  @ApiResponse({
    status: 200,
    description: 'Entity updated successfully.',
    type: EntityResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Entity not found.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateEntityDto: UpdateEntityDto,
  ) {
    return this.entityService.update(id, updateEntityDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an entity' })
  @ApiResponse({ status: 200, description: 'Entity deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Entity not found.' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.entityService.remove(id);
  }
}
