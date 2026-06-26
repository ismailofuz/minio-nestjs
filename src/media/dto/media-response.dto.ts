import { ApiProperty } from '@nestjs/swagger';

export class MediaResponseDto {
  @ApiProperty({ example: 'uuid-v4' })
  id: string;

  @ApiProperty({ example: 'photo.jpg' })
  originalName: string;

  @ApiProperty({ example: 'image/jpeg' })
  mimetype: string;

  @ApiProperty({ example: 204800 })
  size: number;

  @ApiProperty({ example: 'https://minio.example.com/uploads/1234-photo.jpg?...' })
  url: string;

  @ApiProperty()
  createdAt: Date;
}
