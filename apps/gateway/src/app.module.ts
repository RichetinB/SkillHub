import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ResourceModule } from './resource/resource.module';

@Module({
  imports: [HealthModule, UsersModule, AuthModule, ResourceModule],
})
export class AppModule {}
