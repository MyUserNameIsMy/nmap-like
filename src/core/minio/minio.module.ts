import { Global, Logger, Module } from '@nestjs/common';
import { MINIO_TOKEN } from '@/shared/decorators';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Global()
@Module({
  exports: [MINIO_TOKEN],
  providers: [
    {
      inject: [ConfigService],
      provide: MINIO_TOKEN,
      useFactory: async (
        configService: ConfigService,
      ): Promise<Minio.Client> => {
        const logger = new Logger(MinioModule.name);
        const minioOptions = {
          endPoint: configService.getOrThrow<string>('MINIO_ENDPOINT'),
          port: configService.getOrThrow<number>('MINIO_PORT'),
          accessKey: configService.getOrThrow<string>('MINIO_ACCESS_KEY'),
          secretKey: configService.getOrThrow<string>('MINIO_SECRET_KEY'),
          useSSL: configService.get<string>('MINIO_USE_SSL') === 'true',
        };

        const client = new Minio.Client(minioOptions);
        const bucketName =
          configService.getOrThrow<string>('MINIO_BUCKET_NAME');
        logger.log('Checking for Minio bucket...');

        try {
          const bucketExists = await client.bucketExists(bucketName);
          if (!bucketExists) {
            logger.warn(`Bucket "${bucketName}" not found. Creating it...`);
            await client.makeBucket(bucketName);
            logger.log(`Bucket "${bucketName}" created successfully.`);
          } else {
            logger.log(`Bucket "${bucketName}" already exists.`);
          }
        } catch (err) {
          if (err instanceof Error) {
            logger.error(
              `Failed to connect to Minio or check bucket status. ${err}`,
              err.stack,
            );
          } else {
            logger.error(
              'An unknown error occurred while connecting to Minio.',
              err,
            );
          }
          throw err;
        }
        return client;
      },
    },
  ],
})
export class MinioModule {}
