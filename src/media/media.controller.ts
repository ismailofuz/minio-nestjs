import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { MediaResponseDto } from './dto/media-response.dto';
import { MediaService } from './media.service';

@ApiTags('media')
@Controller('media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a file or image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiCreatedResponse({ type: MediaResponseDto })
  upload(@UploadedFile() file: Express.Multer.File): Promise<MediaResponseDto> {
    return this.media.upload(file);
  }

  @Get()
  @ApiOperation({ summary: 'List all uploaded files' })
  @ApiOkResponse({ type: [MediaResponseDto] })
  findAll(): Promise<MediaResponseDto[]> {
    return this.media.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get file metadata and presigned URL by id' })
  @ApiOkResponse({ type: MediaResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<MediaResponseDto> {
    return this.media.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete file from storage and database' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.media.remove(id);
  }
}
