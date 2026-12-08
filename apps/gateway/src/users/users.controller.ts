import { Controller, Delete, Get, Patch, Post } from '@nestjs/common';

@Controller('users')
export class UsersController {
  constructor() {}

  @Get()
  findAll() {
    return 'This action returns all users';
  }

  @Get('/:id')
  findOne() {
    return 'This action returns a user';
  }

  @Patch('/:id')
  update() {
    return 'This action updates a user';
  }

  @Post()
  create() {
    return 'This action creates a user';
  }

  @Delete('/:id')
  delete() {
    return 'This action deletes a user';
  }
}
