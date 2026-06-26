import {Module} from '@nestjs/common';
import {ConfigService} from '@nestjs/config';
import {Client} from 'minio';
import {MinioService} from './minio.service';
import {MinioController} from './minio.controller';
import {MINIO_CLIENT} from './minio.constants';

@Module({
    controllers: [MinioController],
    providers: [
        {
            provide: MINIO_CLIENT,
            inject: [ConfigService],
            useFactory: (config: ConfigService) =>
                new Client({
                    endPoint: config.getOrThrow<string>('MINIO_ENDPOINT'),
                    port: config.getOrThrow<number>('MINIO_PORT'),
                    useSSL: config.get<string>('MINIO_USE_SSL') === 'true',
                    accessKey: config.getOrThrow<string>('MINIO_ACCESS_KEY'),
                    secretKey: config.getOrThrow<string>('MINIO_SECRET_KEY'),
                }),
        },
        MinioService,
    ],
    exports: [MinioService],
})
export class MinioModule {
}
