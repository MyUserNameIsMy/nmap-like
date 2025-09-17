import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '@/shared/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateAdminProfileDto } from '@/modules/admin/dto/admin.dto';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('seed')
  // @UseGuards(AdminAuthGuard) // PROTECT THIS ROUTE!
  @ApiOperation({
    summary: 'Seed the database with initial data',
    description:
      'Deletes all existing categories and entities, then creates a new set of sample data. USE WITH CAUTION.',
  })
  @ApiResponse({ status: 201, description: 'Database seeded successfully.' })
  @ApiResponse({
    status: 500,
    description: 'Internal server error during seeding.',
  })
  seedDatabase() {
    return this.adminService.seedDatabase();
  }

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
  @Patch('profile')
  async updateProfile(@Req() req: any, @Body() dto: CreateAdminProfileDto) {
    const id: string = req?.user?.id;
    return await this.adminService.updateProfile(id, dto);
  }
}
