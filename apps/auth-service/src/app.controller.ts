import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

@Controller()
export class AppController {
  constructor() {}

  @GrpcMethod('AuthService', 'ping')
  ping(test: { message: string }): { message: string } {
    // console.log('ping received');
    return { message: test.message };
  }
}
