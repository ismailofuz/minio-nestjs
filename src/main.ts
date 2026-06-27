import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  const config = new DocumentBuilder()
    .setTitle('NestJS Platform')
    .setDescription(
      'Unified API platform.\n\n' +
        '## Autentifikatsiya\n' +
        '1. `GET /auth/login` — OneID sahifasiga yo\'naltiradi\n' +
        '2. `GET /auth/callback` — JWT token qaytaradi\n' +
        '3. Tokenni **Authorize** tugmasi orqali kiriting (`Bearer <token>`)',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`App running on http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/docs`);
}

bootstrap();
