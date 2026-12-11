import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { redisConfig } from '@skillhub/config';

import { ResourceModule } from './resource/resource.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: () => ({
        connection: redisConfig(),
      }),
    }),
    ResourceModule,
  ],
})
export class AppModule {}
