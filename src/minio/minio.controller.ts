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
import {
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { MinioService } from './minio.service';

@ApiTags('MinIO Storage')
@Controller('files')
export class MinioController {
  constructor(private readonly minio: MinioService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { storage: undefined }))
  @ApiOperation({ summary: 'Fayl yuklash (MinIO bucket)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  async upload(@UploadedFile() file: Express.Multer.File) {
    return this.minio.upload(file);
  }

  @Get()
  @ApiOperation({ summary: 'Barcha fayllar ro\'yxati' })
  list() {
    return this.minio.list();
  }

  @Get(':objectName/url')
  @ApiOperation({ summary: 'Faylga vaqtinchalik URL olish' })
  @ApiParam({ name: 'objectName', description: 'MinIO dagi obyekt nomi' })
  @ApiOkResponse({ schema: { properties: { url: { type: 'string' } } } })
  async getUrl(@Param('objectName') objectName: string) {
    const url = await this.minio.getPresignedUrl(objectName);
    return { url };
  }

  @Get(':objectName/download')
  @ApiOperation({ summary: 'Faylni yuklab olish (stream)' })
  @ApiParam({ name: 'objectName', description: 'MinIO dagi obyekt nomi' })
  async download(@Param('objectName') objectName: string, @Res() res: Response) {
    const stream = await this.minio.download(objectName);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${objectName}"`,
    );
    stream.pipe(res);
  }

  @Delete(':objectName')
  @ApiOperation({ summary: 'Faylni o\'chirish' })
  @ApiParam({ name: 'objectName', description: 'MinIO dagi obyekt nomi' })
  @ApiOkResponse({ schema: { properties: { deleted: { type: 'string' } } } })
  async delete(@Param('objectName') objectName: string) {
    await this.minio.delete(objectName);
    return { deleted: objectName };
  }
}
