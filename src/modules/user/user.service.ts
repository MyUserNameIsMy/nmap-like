import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateUserProfileDto,
  UpdateUserProfileDto,
} from '@/modules/user/dto/user.dto';
import { PrismaService } from '@/core/prisma/prisma.service';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

@Injectable()
export class UserService {
  constructor(private readonly prismaService: PrismaService) {}
  async createProfile(dto: CreateUserProfileDto) {
    try {
      const userProfile = await this.prismaService.user.create({
        data: {
          firstName: dto.first_name,
          lastName: dto.last_name,
          dateOfBirth: dto.date_of_birth,
          photoUrl: dto.photo_url,
          telegramId: dto.telegram_id,
          walletBalance: 0,
          walletCurrency: 'KZT',
        },
      });

      return {
        success: true,
        message: 'User profile created successfully',
        data: userProfile,
      };
    } catch (err) {
      if (
        err instanceof PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new BadRequestException('User already exists');
      }

      if (!(err instanceof Error)) {
        throw new InternalServerErrorException(
          'An unknown error occurred while creating user profile',
        );
      }

      throw new InternalServerErrorException(
        `Failed to create user profile: ${err.message}`,
      );
    }
  }

  async getProfile(telegramId: string) {
    try {
      const userProfile = await this.prismaService.user.findFirst({
        where: { telegramId: telegramId },
      });

      if (!userProfile) {
        throw new NotFoundException(
          `User with Telegram ID ${telegramId} not found`,
        );
      }

      return {
        success: true,
        message: 'User profile retrieved successfully',
        data: userProfile,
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

  async updateProfile(telegramId: string, dto: UpdateUserProfileDto) {
    try {
      const updatedUserProfile = await this.prismaService.user.update({
        where: { telegramId: telegramId },
        data: {
          firstName: dto.first_name,
          lastName: dto.last_name,
          dateOfBirth: dto.date_of_birth,
          photoUrl: dto.photo_url,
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
        throw new NotFoundException(
          `User with Telegram ID ${telegramId} not found`,
        );
      }

      throw new InternalServerErrorException(
        `Failed to update user profile: ${err}`,
      );
    }
  }
}
