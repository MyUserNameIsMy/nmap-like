import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateAdminProfileDto,
  UpdateAdminProfileDto,
} from '@/modules/admin/dto/admin.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(private readonly prismaService: PrismaService) {}

  async createProfile(dto: CreateAdminProfileDto) {
    try {
      if (dto.password !== dto.confirm_password) {
        throw new BadRequestException('Passwords do not match');
      }
      const adminProfile = await this.prismaService.admin.create({
        data: {
          firstName: dto.first_name,
          lastName: dto.last_name,
          photoUrl: dto.photo_url,
          passwordHash: await bcrypt.hash(dto.password, 10),
          email: dto.email,
        },
      });

      return {
        success: true,
        message: 'Admin profile created successfully',
        data: adminProfile,
      };
    } catch (err) {
      if (
        err instanceof PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new BadRequestException('Admin already exists');
      }

      if (!(err instanceof Error)) {
        throw new InternalServerErrorException(
          'An unknown error occurred while creating admin profile',
        );
      }

      throw new InternalServerErrorException(
        `Failed to create admin profile: ${err.message}`,
      );
    }
  }

  async getProfile(id: string) {
    try {
      const adminProfile = await this.prismaService.admin.findFirst({
        where: { id: id },
      });

      if (!adminProfile) {
        throw new NotFoundException(`Admin with ID ${id} not found`);
      }
      const { passwordHash, ...result } = adminProfile;
      return {
        success: true,
        message: 'Admin profile retrieved successfully',
        data: result,
      };
    } catch (err) {
      if (
        err instanceof PrismaClientKnownRequestError ||
        err instanceof NotFoundException
      ) {
        throw new BadRequestException(err.message);
      }

      throw new BadRequestException(err);
    }
  }

  async updateProfile(id: string, dto: UpdateAdminProfileDto) {
    try {
      if (dto?.confirm_password && dto.confirm_password !== dto.password) {
        throw new BadRequestException('Passwords do not match');
      }

      const updatedUserProfile = await this.prismaService.user.update({
        where: { id: id },
        data: {
          firstName: dto.first_name,
          lastName: dto.last_name,
          photoUrl: dto.photo_url,
          ...(dto?.confirm_password
            ? { passwordHash: await bcrypt.hash(dto.confirm_password, 10) }
            : {}),
        },
      });

      return {
        success: true,
        message: 'User profile updated successfully',
        data: updatedUserProfile,
      };
    } catch (err) {
      if (
        err instanceof PrismaClientKnownRequestError &&
        err.code === 'P2025'
      ) {
        throw new NotFoundException(`User with Telegram ID ${id} not found`);
      }

      throw new InternalServerErrorException(
        `Failed to update user profile: ${err}`,
      );
    }
  }
}
