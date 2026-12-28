import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Step 1: read allowed origins and clean them like FastAPI does (no spaces, no last "/")
  const setting = process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://127.0.0.1:3000';
  const origins = setting.split(',').map((origin) => origin.trim().replace(/\/+$/, ''));
  app.enableCors({ origin: origins });

  // Step 2: check every request body against its DTO; unknown fields give 400
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  // Step 3: start the server
  await app.listen(process.env.PORT || 4000);
}

void bootstrap();