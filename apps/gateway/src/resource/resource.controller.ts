import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import type {
  CompleteUploadRequest,
  CreateResourceRequest,
  DeleteResourceRequest,
  ListResourcesRequest,
  RequestDownloadRequest,
  RequestUploadRequest,
  ResourceGrpcService,
} from '@skillhub/contracts';

@Controller('resources')
export class ResourceController {
  constructor(@Inject('RESOURCE_SERVICE') private readonly grpc: ClientGrpc) {}

  @Get()
  listResources(@Query() request: ListResourcesRequest) {
    return this.grpc
      .getService<ResourceGrpcService>('ResourceService')
      .listResources(request);
  }

  @Post()
  createResource(@Body() request: CreateResourceRequest) {
    return this.grpc
      .getService<ResourceGrpcService>('ResourceService')
      .createResource(request);
  }

  @Get(':id')
  getResource(@Param('id') id: string) {
    return this.grpc
      .getService<ResourceGrpcService>('ResourceService')
      .getResource({ id });
  }

  @Post('upload')
  requestUpload(@Body() request: RequestUploadRequest) {
    return this.grpc
      .getService<ResourceGrpcService>('ResourceService')
      .requestUpload(request);
  }

  @Post('upload/complete')
  completeUpload(@Body() request: CompleteUploadRequest) {
    return this.grpc
      .getService<ResourceGrpcService>('ResourceService')
      .completeUpload(request);
  }

  @Post('download')
  requestDownload(@Body() request: RequestDownloadRequest) {
    return this.grpc
      .getService<ResourceGrpcService>('ResourceService')
      .requestDownload(request);
  }

  @Delete(':id')
  deleteResource(@Param('id') resourceId: string) {
    const request: DeleteResourceRequest = { resourceId };
    return this.grpc
      .getService<ResourceGrpcService>('ResourceService')
      .deleteResource(request);
  }
}
