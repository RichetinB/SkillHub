import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { ResourceModule } from './resource/resource.module';
import { StorageModule } from './storage/storage.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    PrismaModule,
    ResourceModule,
    StorageModule,
  ],
})
export class AppModule {}
