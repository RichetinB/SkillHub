import { loadEnvFile, env } from '@skillhub/config';

loadEnvFile();

export const config = {
  authServiceUrl: env('AUTH_GRPC_URL', 'localhost:5042'),
};
