import { Controller, Get, Inject, Post } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { AuthGrpcService } from '@skillhub/contracts';
import { console } from 'inspector/promises';

@Controller('auth')
export class AuthController {
  constructor(@Inject('AUTH_SERVICE') private readonly grpc: ClientGrpc) {}

  @Post('login')
  login() {
    return 'This action logs in a user';
  }

  @Post('logout')
  logout() {
    return 'This action logs out a user';
  }

  @Get('test')
  test() {
    console.log('test');
    return this.grpc
      .getService<AuthGrpcService>('AuthService')
      .ping({ message: 'Hello from gateway' });
  }
}
