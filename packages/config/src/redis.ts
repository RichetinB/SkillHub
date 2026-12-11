import { env } from './env.js';

export function redisConfig() {
  return {
    host: env('REDIS_HOST', 'localhost'),
    port: Number(env('REDIS_PORT', '6379')),
    password: env('REDIS_PASSWORD'),
  };
}
