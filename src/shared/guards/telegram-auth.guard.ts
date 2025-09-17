import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { Request } from 'express';

@Injectable()
export class TelegramAuthGuard implements CanActivate {
  constructor(private readonly prismaService: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const x_telegram_id: string | undefined = request.get('X-Telegram-Id');

    if (!x_telegram_id) {
      throw new BadRequestException('X-Telegram-Id header is missing');
    }

    const user = await this.prismaService.user.findFirst({
      where: { telegramId: x_telegram_id },
    });

    if (!user) {
      throw new UnauthorizedException('Unauthorized User');
    }

    return true;
  }
}
