import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MinioService } from '../minio/minio.service';
import { MediaResponseDto } from './dto/media-response.dto';
import { Media } from './entities/media.entity';

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(Media)
    private readonly repo: Repository<Media>,
    private readonly minio: MinioService,
  ) {}

  async upload(file: Express.Multer.File): Promise<MediaResponseDto> {
    const { objectName, etag: _ } = await this.minio.upload(file);

    const media = this.repo.create({
      originalName: file.originalname,
      objectName,
      mimetype: file.mimetype,
      size: file.size,
    });

    const saved = await this.repo.save(media);
    const url = await this.minio.getPresignedUrl(objectName);
    return this.toDto(saved, url);
  }

  async findAll(): Promise<MediaResponseDto[]> {
    const list = await this.repo.find({ order: { createdAt: 'DESC' } });
    return Promise.all(
      list.map(async (m) => {
        const url = await this.minio.getPresignedUrl(m.objectName);
        return this.toDto(m, url);
      }),
    );
  }

  async findOne(id: string): Promise<MediaResponseDto> {
    const media = await this.repo.findOneBy({ id });
    if (!media) throw new NotFoundException(`Media ${id} not found`);
    const url = await this.minio.getPresignedUrl(media.objectName);
    return this.toDto(media, url);
  }

  async remove(id: string): Promise<void> {
    const media = await this.repo.findOneBy({ id });
    if (!media) throw new NotFoundException(`Media ${id} not found`);
    await this.minio.delete(media.objectName);
    await this.repo.remove(media);
  }

  private toDto(media: Media, url: string): MediaResponseDto {
    return {
      id: media.id,
      originalName: media.originalName,
      mimetype: media.mimetype,
      size: media.size,
      url,
      createdAt: media.createdAt,
    };
  }
}
