import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ClientsModule } from '@nestjs/microservices';
import { env, grpcConfig } from '@skillhub/config';
import { RESOURCE_QUEUE } from '@skillhub/contracts';

import { ResourceProcessor } from './resource.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: RESOURCE_QUEUE,
    }),

    ClientsModule.registerAsync([
      {
        name: 'RESOURCE_CLIENT',
        useFactory: () =>
          grpcConfig('resource', env('RESOURCE_GRPC_URL', 'localhost:50052')),
      },
    ]),
  ],
  providers: [ResourceProcessor],
})
export class ResourceModule {}
