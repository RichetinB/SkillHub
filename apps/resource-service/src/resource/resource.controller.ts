import { Controller } from '@nestjs/common';

import { CreateResourceDto } from './dto/create-resource.dto';
import { RequestUploadDto } from './dto/request-upload.dto';
import { ResourceService } from './resource.service';
import { GrpcMethod } from '@nestjs/microservices';
import type {
  GetResourceRequest,
  GetResourceResponse,
  ListResourcesResponse,
  RequestUploadResponse,
  CompleteUploadResponse,
  RequestDownloadResponse,
  DeleteResourceResponse,
  CleanupResourceResponse,
  CleanupUploadResponse,
} from '@skillhub/contracts';

import { ListResourcesDto } from './dto/list-resources.dto';
import { CompleteUploadDto } from './dto/complete-upload.dto';
import { RequestDownloadDto } from './dto/request-download.dto';
import { DeleteResourceDto } from './dto/delete-resource.dto';
import { CleanupResourceDto } from './dto/cleanup-resource.dto';
import { CleanupUploadDto } from './dto/cleanup-upload.dto';

@Controller('resources')
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @GrpcMethod('ResourceService', 'ListResources')
  async listResources(
    request: ListResourcesDto,
  ): Promise<ListResourcesResponse> {
    const resources = await this.resourceService.findAll(request.courseId);

    return {
      resources: resources.map((resource) => ({
        id: resource.id,
        courseId: resource.courseId,
        ownerId: resource.ownerId,
        title: resource.title,
        status: resource.status,
      })),
    };
  }

  @GrpcMethod('ResourceService', 'CreateResource')
  async createResource(
    request: CreateResourceDto,
  ): Promise<GetResourceResponse> {
    const resource = await this.resourceService.create(request);

    return {
      id: resource.id,
      courseId: resource.courseId,
      ownerId: resource.ownerId,
      title: resource.title,
      status: resource.status,
    };
  }

  @GrpcMethod('ResourceService', 'GetResource')
  async getResource(request: GetResourceRequest): Promise<GetResourceResponse> {
    const resource = await this.resourceService.findOne(request.id);

    return {
      id: resource.id,
      courseId: resource.courseId,
      ownerId: resource.ownerId,
      title: resource.title,
      status: resource.status,
    };
  }

  @GrpcMethod('ResourceService', 'Ping')
  ping(request: { message: string }): { message: string } {
    return {
      message: `Resource Service: ${request.message}`,
    };
  }

  @GrpcMethod('ResourceService', 'RequestUpload')
  requestUpload(request: RequestUploadDto): Promise<RequestUploadResponse> {
    return this.resourceService.requestUpload(request);
  }

  @GrpcMethod('ResourceService', 'CompleteUpload')
  completeUpload(request: CompleteUploadDto): Promise<CompleteUploadResponse> {
    return this.resourceService.completeUpload(request);
  }

  @GrpcMethod('ResourceService', 'RequestDownload')
  requestDownload(
    request: RequestDownloadDto,
  ): Promise<RequestDownloadResponse> {
    return this.resourceService.requestDownload(request);
  }

  @GrpcMethod('ResourceService', 'DeleteResource')
  deleteResource(request: DeleteResourceDto): Promise<DeleteResourceResponse> {
    return this.resourceService.deleteResource(request);
  }

  @GrpcMethod('ResourceService', 'CleanupResource')
  cleanupResource(
    request: CleanupResourceDto,
  ): Promise<CleanupResourceResponse> {
    return this.resourceService.cleanupResource(request);
  }

  @GrpcMethod('ResourceService', 'CleanupUpload')
  cleanupUpload(request: CleanupUploadDto): Promise<CleanupUploadResponse> {
    return this.resourceService.cleanupUpload(request);
  }
}
