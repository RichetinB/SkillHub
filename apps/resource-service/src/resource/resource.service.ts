import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResourceDto } from './dto/create-resource.dto';
import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { randomUUID } from 'node:crypto';

import type {
  CompleteUploadRequest,
  CompleteUploadResponse,
  RequestUploadRequest,
  RequestUploadResponse,
  RequestDownloadRequest,
  RequestDownloadResponse,
  DeleteResourceRequest,
  DeleteResourceResponse,
  CleanupResourceRequest,
  CleanupResourceResponse,
  CleanupUploadRequest,
  CleanupUploadResponse,
} from '@skillhub/contracts';
import { StorageService } from '../storage/storage.service';

import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';

import {
  RESOURCE_QUEUE,
  RESOURCE_CLEANUP_JOB,
  UPLOAD_CLEANUP_JOB,
} from '@skillhub/contracts';

import type { ResourceJobData } from '@skillhub/contracts';

@Injectable()
export class ResourceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,

    @InjectQueue(RESOURCE_QUEUE)
    private readonly resourceQueue: Queue<ResourceJobData>,
  ) {}

  findAll(courseId: string) {
    return this.prisma.resource.findMany({
      where: {
        courseId,
        deletedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  create(dto: CreateResourceDto) {
    return this.prisma.resource.create({
      data: {
        courseId: dto.courseId,
        chapterId: dto.chapterId,
        ownerId: dto.ownerId,
        title: dto.title,
        description: dto.description,
      },
    });
  }

  async findOne(id: string) {
    const resource = await this.prisma.resource.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!resource) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'Resource not found',
      });
    }

    return resource;
  }

  async requestUpload(
    request: RequestUploadRequest,
  ): Promise<RequestUploadResponse> {
    const resource = await this.findOne(request.resourceId);

    if (resource.status !== 'PENDING_UPLOAD') {
      throw new RpcException({
        code: status.FAILED_PRECONDITION,
        message: 'Resource is not waiting for an upload',
      });
    }

    const expiresIn = 300;

    const objectKey = `uploads/${resource.id}/${randomUUID()}.pdf`;

    const uploadUrl = await this.storage.generateUploadUrl(
      objectKey,
      request.mimeType,
    );

    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    const session = await this.prisma.uploadSession.create({
      data: {
        resourceId: resource.id,
        bucket: this.storage.getBucket(),
        objectKey,
        filename: request.filename,
        mimeType: request.mimeType,
        expiresAt,
      },
    });

    // NOUVEAU : planification du nettoyage
    await this.resourceQueue.add(
      UPLOAD_CLEANUP_JOB,
      {
        uploadId: session.id,
      },
      {
        jobId: `upload-cleanup-${session.id}`,
        delay: Math.max(0, session.expiresAt.getTime() - Date.now()),
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: {
          age: 3600,
        },
        removeOnFail: {
          age: 86400,
        },
      },
    );

    return {
      uploadId: session.id,
      uploadUrl,
      objectKey,
      expiresIn,
    };
  }

  async completeUpload(
    request: CompleteUploadRequest,
  ): Promise<CompleteUploadResponse> {
    const session = await this.prisma.uploadSession.findUnique({
      where: {
        id: request.uploadId,
      },
      include: {
        resource: true,
      },
    });

    if (!session) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'Upload session not found',
      });
    }

    if (
      session.completedAt ||
      session.expiresAt <= new Date() ||
      session.resource.deletedAt ||
      session.resource.status !== 'PENDING_UPLOAD'
    ) {
      throw new RpcException({
        code: status.FAILED_PRECONDITION,
        message: 'Upload session is no longer valid',
      });
    }

    const metadata = await this.storage.getObjectMetadata(session.objectKey);

    const size = metadata.ContentLength;

    if (
      size === undefined ||
      size === 0 ||
      size > 10 * 1024 * 1024 ||
      metadata.ContentType !== session.mimeType ||
      !metadata.ETag
    ) {
      throw new RpcException({
        code: status.INVALID_ARGUMENT,
        message: 'Invalid file metadata',
      });
    }

    const finalKey = `originals/${session.resourceId}/${randomUUID()}.pdf`;

    await this.storage.copyObject(session.objectKey, finalKey, metadata.ETag);

    const isPdf = await this.storage.hasPdfSignature(finalKey);

    if (!isPdf) {
      throw new RpcException({
        code: status.INVALID_ARGUMENT,
        message: 'Invalid PDF signature',
      });
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.resource.updateMany({
        where: {
          id: session.resourceId,
          status: 'PENDING_UPLOAD',
          deletedAt: null,
        },
        data: {
          status: 'AVAILABLE',
        },
      });

      if (updated.count !== 1) {
        throw new RpcException({
          code: status.FAILED_PRECONDITION,
          message: 'Resource already processed',
        });
      }

      const file = await tx.resourceFile.create({
        data: {
          resourceId: session.resourceId,
          bucket: session.bucket,
          objectKey: finalKey,
          filename: session.filename,
          mimeType: session.mimeType,
          size: BigInt(size),
          kind: 'ORIGINAL',
        },
      });

      const completed = await tx.uploadSession.updateMany({
        where: {
          id: session.id,
          completedAt: null,
          expiresAt: {
            gt: new Date(),
          },
        },
        data: {
          completedAt: new Date(),
        },
      });

      if (completed.count !== 1) {
        throw new RpcException({
          code: status.FAILED_PRECONDITION,
          message: 'Upload session expired or completed',
        });
      }

      return {
        resourceId: session.resourceId,
        fileId: file.id,
        filename: file.filename,
        mimeType: file.mimeType,
        size: file.size.toString(),
        status: 'AVAILABLE',
      };
    });
  }

  async requestDownload(
    request: RequestDownloadRequest,
  ): Promise<RequestDownloadResponse> {
    const resource = await this.findOne(request.resourceId);

    if (resource.status !== 'AVAILABLE') {
      throw new RpcException({
        code: status.FAILED_PRECONDITION,
        message: 'Resource is not available',
      });
    }

    const file = await this.prisma.resourceFile.findFirst({
      where: {
        resourceId: resource.id,
        kind: 'ORIGINAL',
      },
    });

    if (!file) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'Original file not found',
      });
    }

    const expiresIn = 300;

    const downloadUrl = await this.storage.generateDownloadUrl(
      file.objectKey,
      file.filename,
      expiresIn,
    );

    return {
      downloadUrl,
      filename: file.filename,
      mimeType: file.mimeType,
      size: file.size.toString(),
      expiresIn,
    };
  }

  async deleteResource(
    request: DeleteResourceRequest,
  ): Promise<DeleteResourceResponse> {
    const resource = await this.prisma.resource.findUnique({
      where: {
        id: request.resourceId,
      },
    });

    if (!resource) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'Resource not found',
      });
    }

    await this.prisma.resource.updateMany({
      where: {
        id: resource.id,
        deletedAt: null,
      },
      data: {
        status: 'DELETED',
        deletedAt: new Date(),
      },
    });

    await this.resourceQueue.add(
      RESOURCE_CLEANUP_JOB,
      {
        resourceId: resource.id,
      },
      {
        jobId: `resource-cleanup-${resource.id}`,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: {
          age: 3600,
        },
        removeOnFail: {
          age: 86400,
        },
      },
    );

    return {
      resourceId: resource.id,
      status: 'DELETED',
    };
  }

  async cleanupResource(
    request: CleanupResourceRequest,
  ): Promise<CleanupResourceResponse> {
    const resource = await this.prisma.resource.findUnique({
      where: {
        id: request.resourceId,
      },
      include: {
        files: true,
      },
    });

    if (!resource) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'Resource not found',
      });
    }

    if (resource.status !== 'DELETED' || !resource.deletedAt) {
      throw new RpcException({
        code: status.FAILED_PRECONDITION,
        message: 'Resource must be deleted before cleanup',
      });
    }

    for (const file of resource.files) {
      await this.storage.deleteObject(file.bucket, file.objectKey);
    }

    return {
      resourceId: resource.id,
      success: true,
    };
  }

  async cleanupUpload(
    request: CleanupUploadRequest,
  ): Promise<CleanupUploadResponse> {
    const session = await this.prisma.uploadSession.findUnique({
      where: {
        id: request.uploadId,
      },
    });

    if (!session) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'Upload session not found',
      });
    }

    if (session.expiresAt > new Date()) {
      throw new RpcException({
        code: status.FAILED_PRECONDITION,
        message: 'Upload session has not expired',
      });
    }

    await this.storage.deleteObject(session.bucket, session.objectKey);

    return {
      uploadId: session.id,
      success: true,
    };
  }
}
