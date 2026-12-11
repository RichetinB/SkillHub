import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { ResourceModule } from './resource/resource.module';
import { StorageModule } from './storage/storage.module';

import { BullModule } from '@nestjs/bullmq';
import { redisConfig } from '@skillhub/config';

@Module({
  imports: [
    ConfigModule.forRoot(),
    PrismaModule,
    ResourceModule,
    StorageModule,
    BullModule.forRootAsync({
      useFactory: () => ({
        connection: redisConfig(),
      }),
    }),
  ],
})
export class AppModule {}
