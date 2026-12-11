import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';
import { ResourceController } from './resource.controller';
import { ResourceService } from './resource.service';

import { BullModule } from '@nestjs/bullmq';
import { RESOURCE_QUEUE } from '@skillhub/contracts';

@Module({
  imports: [
    PrismaModule,
    StorageModule,
    BullModule.registerQueue({ name: RESOURCE_QUEUE }),
  ],
  controllers: [ResourceController],
  providers: [ResourceService],
})
export class ResourceModule {}
