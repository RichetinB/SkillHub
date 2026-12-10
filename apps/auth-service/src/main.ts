import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { MicroserviceOptions } from '@nestjs/microservices';
import { env, grpcConfig, loadEnvFile } from '@skillhub/config';

loadEnvFile();

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    grpcConfig('auth', env('AUTH_GRPC_URL', 'localhost:4002')),
  );
  await app.listen();
}
await bootstrap();
