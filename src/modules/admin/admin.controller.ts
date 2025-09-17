import { Controller, UseGuards, Req, Get, Post, Body } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '@/shared/guards/jwt-auth.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CreateAdminProfileDto } from '@/modules/admin/dto/admin.dto';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('profile')
  async createProfile(@Body() dto: CreateAdminProfileDto) {
    return await this.adminService.createProfile(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getAdminProfile(@Req() req: any) {
    const id: string = req?.user?.id;
    return await this.adminService.getProfile(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('profile')
  async updateProfile(@Req() req: any, @Body() dto: CreateAdminProfileDto) {
    const id: string = req?.user?.id;
    return await this.adminService.updateProfile(id, dto);
  }
}
