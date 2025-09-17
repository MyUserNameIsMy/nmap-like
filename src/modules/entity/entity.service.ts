import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEntityDto } from './dto/create-entity.dto';
import { UpdateEntityDto } from './dto/update-entity.dto';
import { PrismaService } from '@/core/prisma/prisma.service';

import { QueryEntityDto } from './dto/query-entity.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class EntityService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createEntityDto: CreateEntityDto) {
    const { categoryId, parentIds, ...entityData } = createEntityDto;

    // Check if category exists
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      throw new NotFoundException(`Category with ID "${categoryId}" not found`);
    }

    return this.prisma.entity.create({
      data: {
        ...entityData,
        category: {
          connect: { id: categoryId },
        },
        parents:
          parentIds && parentIds.length > 0
            ? { connect: parentIds.map((id) => ({ id })) }
            : undefined,
      },
      include: {
        parents: true,
        children: true,
      },
    });
  }

  async findAll(queryDto: QueryEntityDto) {
    const {
      page = 1,
      limit = 10,
      name,
      category,
      startDate,
      endDate,
    } = queryDto;
    const skip = (page - 1) * limit;

    const where: Prisma.EntityWhereInput = {};

    if (name) {
      where.name = {
        contains: name,
        mode: 'insensitive',
      };
    }

    if (category) {
      where.category = {
        name: {
          equals: category,
          mode: 'insensitive',
        },
      };
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.entity.findMany({
        where,
        skip,
        take: limit,
        include: {
          parents: true,
          children: true,
          category: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.entity.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string) {
    const entity = await this.prisma.entity.findUnique({
      where: { id },
      include: {
        parents: true,
        children: true,
      },
    });

    if (!entity) {
      throw new NotFoundException(`Entity with ID "${id}" not found`);
    }
    return entity;
  }

  async update(id: string, updateEntityDto: UpdateEntityDto) {
    await this.findOne(id); // Ensure entity exists
    const { categoryId, parentIds, ...entityData } = updateEntityDto;

    return this.prisma.entity.update({
      where: { id },
      data: {
        ...entityData,
        category: categoryId ? { connect: { id: categoryId } } : undefined,
        parents: parentIds
          ? { set: parentIds.map((pid) => ({ id: pid })) }
          : undefined,
      },
      include: {
        parents: true,
        children: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.entity.delete({ where: { id } });
  }
}
