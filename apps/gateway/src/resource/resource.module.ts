import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { env, grpcConfig, loadEnvFile } from '@skillhub/config';
import { ResourceController } from './resource.controller';

loadEnvFile();

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RESOURCE_SERVICE',
        ...grpcConfig('resource', env('RESOURCE_GRPC_URL')),
      },
    ]),
  ],
  controllers: [ResourceController],
})
export class ResourceModule {}
