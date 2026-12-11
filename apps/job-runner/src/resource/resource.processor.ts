import { Inject, Logger } from '@nestjs/common';
import type { OnModuleInit } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import type { ClientGrpc } from '@nestjs/microservices';
import type { Job } from 'bullmq';
import { lastValueFrom, timeout } from 'rxjs';

import {
  RESOURCE_QUEUE,
  RESOURCE_CLEANUP_JOB,
  UPLOAD_CLEANUP_JOB,
} from '@skillhub/contracts';

import type {
  ResourceJobData,
  ResourceCleanupJobData,
  UploadCleanupJobData,
  ResourceServiceClient,
} from '@skillhub/contracts';

@Processor(RESOURCE_QUEUE)
export class ResourceProcessor extends WorkerHost implements OnModuleInit {
  private readonly logger = new Logger(ResourceProcessor.name);

  private resourceService!: ResourceServiceClient;

  constructor(
    @Inject('RESOURCE_CLIENT')
    private readonly client: ClientGrpc,
  ) {
    super();
  }

  onModuleInit(): void {
    this.resourceService =
      this.client.getService<ResourceServiceClient>('ResourceService');
  }

  async process(job: Job<ResourceJobData>): Promise<void> {
    switch (job.name) {
      case RESOURCE_CLEANUP_JOB:
        await this.cleanup(job.data as ResourceCleanupJobData);
        break;

      case UPLOAD_CLEANUP_JOB:
        await this.cleanupUpload(job.data as UploadCleanupJobData);
        break;

      default:
        throw new Error(`Unknown job: ${job.name}`);
    }
  }

  private async cleanup(data: ResourceCleanupJobData): Promise<void> {
    this.logger.log(`Cleaning resource ${data.resourceId}`);

    const response = await lastValueFrom(
      this.resourceService
        .cleanupResource({
          resourceId: data.resourceId,
        })
        .pipe(timeout(30_000)),
    );

    if (!response.success) {
      throw new Error('Resource cleanup failed');
    }

    this.logger.log(`Resource ${data.resourceId} successfully cleaned`);
  }

  private async cleanupUpload(data: UploadCleanupJobData): Promise<void> {
    this.logger.log(`Cleaning upload ${data.uploadId}`);

    const response = await lastValueFrom(
      this.resourceService
        .cleanupUpload({
          uploadId: data.uploadId,
        })
        .pipe(timeout(30_000)),
    );

    if (!response.success) {
      throw new Error('Upload cleanup failed');
    }

    this.logger.log(`Upload ${data.uploadId} successfully cleaned`);
  }
}
