import { loadEnvFile, env } from '@skillhub/config';
import { defineConfig } from 'prisma/config';

loadEnvFile();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: env('RESOURCE_DATABASE_URL'),
    shadowDatabaseUrl: env('RESOURCE_SHADOW_DATABASE_URL'),
  },
});
