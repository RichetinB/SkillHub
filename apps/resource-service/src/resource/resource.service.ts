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
} from '@skillhub/contracts';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class ResourceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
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

    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    const objectKey = `uploads/${resource.id}/${randomUUID()}.pdf`;

    const uploadUrl = await this.storage.generateUploadUrl(
      objectKey,
      request.mimeType,
    );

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

    return {
      resourceId: resource.id,
      status: 'DELETED',
    };
  }
}
