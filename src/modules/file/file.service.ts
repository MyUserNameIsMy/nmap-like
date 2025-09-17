import { BadRequestException, Injectable } from '@nestjs/common';
import { Response } from 'express';
import { InjectMinio } from '@/shared/decorators';
import * as Minio from 'minio';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FileService {
  constructor(
    @InjectMinio() private readonly minioService: Minio.Client,
    private readonly configService: ConfigService,
  ) {}

  async getFile(filename: string, res: Response) {
    try {
      const stream = await this.minioService.getObject(
        this.configService.getOrThrow<string>('MINIO_BUCKET_NAME'),
        filename,
      );

      const chunks: Buffer[] = [];
      for await (const chunk of stream) {
        chunks.push(chunk);
      }

      const buffer = Buffer.concat(chunks);
      res.send(buffer);
    } catch {
      throw new BadRequestException('Error loading file');
    }
  }
}
