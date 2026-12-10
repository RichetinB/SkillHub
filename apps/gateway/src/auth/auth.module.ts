import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { ClientsModule } from '@nestjs/microservices';
import { env, grpcConfig, loadEnvFile } from '@skillhub/config';

loadEnvFile();

@Module({
  imports: [
    ClientsModule.register([
      { name: 'AUTH_SERVICE', ...grpcConfig('auth', env('AUTH_GRPC_URL')) },
    ]),
  ],
  controllers: [AuthController],
})
export class AuthModule {}
