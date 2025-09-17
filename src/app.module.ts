import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';
import { MinioModule } from './core/minio/minio.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { JwtModule } from '@nestjs/jwt';
import { getJWTAsyncConfig } from '@/config/jwt.config';
import { CategoryModule } from '@/modules/category/category.module';
import { EntityModule } from './modules/entity/entity.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    MinioModule,
    JwtModule.registerAsync(getJWTAsyncConfig()),
    AdminModule,
    AuthModule,
    CategoryModule,
    EntityModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
