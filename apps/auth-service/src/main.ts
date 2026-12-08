import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { resolve } from 'node:path';
import type { MicroserviceOptions } from '@nestjs/microservices';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.GRPC,
      options: {
        url: '127.0.0.1:4002',
        package: 'auth',
        protoPath: resolve(process.cwd(), '../../packages/proto/auth.proto'),
      },
    },
  );
  await app.listen();
}
await bootstrap();
