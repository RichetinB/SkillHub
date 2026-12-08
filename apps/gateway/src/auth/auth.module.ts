import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { resolve } from 'node:path';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'AUTH_SERVICE',
        transport: Transport.GRPC,
        options: {
          url: '127.0.0.1:4002',
          package: 'auth',
          protoPath: resolve(process.cwd(), '../../packages/proto/auth.proto'),
        },
      },
    ]),
  ],
  controllers: [AuthController],
})
export class AuthModule {}
