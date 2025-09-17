import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';
import { MinioModule } from './core/minio/minio.module';
import { UserModule } from './modules/user/user.module';
import { AdminModule } from './modules/admin/admin.module';
import { QuestionnaireModule } from './modules/questionnaire/questionnaire.module';
import { AuthModule } from './modules/auth/auth.module';
import { FileModule } from './modules/file/file.module';
import { JwtModule } from '@nestjs/jwt';
import { getJWTAsyncConfig } from '@/config/jwt.config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    MinioModule,
    JwtModule.registerAsync(getJWTAsyncConfig()),
    UserModule,
    AdminModule,
    QuestionnaireModule,
    AuthModule,
    FileModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
