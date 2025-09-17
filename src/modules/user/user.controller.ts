import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Headers,
  Patch,
} from '@nestjs/common';
import { UserService } from './user.service';
import {
  CreateUserProfileDto,
  UpdateUserProfileDto,
} from '@/modules/user/dto/user.dto';
import { TelegramAuthGuard } from '@/shared/guards/telegram-auth.guard';
import { ApiHeader } from '@nestjs/swagger';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('profile')
  async createProfile(@Body() dto: CreateUserProfileDto) {
    return await this.userService.createProfile(dto);
  }

  @ApiHeader({
    name: 'x-telegram-id',
    required: true,
    description: 'Telegram ID пользователя',
    example: '123456789',
  })
  @UseGuards(TelegramAuthGuard)
  @Get('me')
  async getProfile(@Headers('x-telegram-id') telegramId: string) {
    return await this.userService.getProfile(telegramId);
  }

  @ApiHeader({
    name: 'x-telegram-id',
    required: true,
    description: 'Telegram ID пользователя',
    example: '123456789',
  })
  @UseGuards(TelegramAuthGuard)
  @Patch('profile')
  async updateProfile(
    @Headers('x-telegram-id') telegramId: string,
    @Body() dto: UpdateUserProfileDto,
  ) {
    return await this.userService.updateProfile(telegramId, dto);
  }
}
