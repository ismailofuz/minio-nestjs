import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { MinioService } from './minio.service';

@Controller('files')
export class MinioController {
  constructor(private readonly minio: MinioService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { storage: undefined }))
  async upload(@UploadedFile() file: Express.Multer.File) {
    return this.minio.upload(file);
  }

  @Get()
  list() {
    return this.minio.list();
  }

  @Get(':objectName/url')
  async getUrl(@Param('objectName') objectName: string) {
    const url = await this.minio.getPresignedUrl(objectName);
    return { url };
  }

  @Get(':objectName/download')
  async download(@Param('objectName') objectName: string, @Res() res: Response) {
    const stream = await this.minio.download(objectName);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${objectName}"`,
    );
    stream.pipe(res);
  }

  @Delete(':objectName')
  async delete(@Param('objectName') objectName: string) {
    await this.minio.delete(objectName);
    return { deleted: objectName };
  }
}
