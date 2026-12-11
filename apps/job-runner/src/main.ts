import { NestFactory } from '@nestjs/core';
import { loadEnvFile } from '@skillhub/config';

import { AppModule } from './app.module';

loadEnvFile();

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  app.enableShutdownHooks();
}

void bootstrap();
