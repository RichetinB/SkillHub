import type { Observable } from 'rxjs';

export interface GetResourceRequest {
  id: string;
}

export interface GetResourceResponse {
  id: string;
  courseId: string;
  ownerId: string;
  title: string;
  status: string;
}

export interface ResourceGrpcService {
  ping(request: { message: string }): { message: string };

  getResource(request: GetResourceRequest): Promise<GetResourceResponse>;

  createResource(request: CreateResourceRequest): Promise<GetResourceResponse>;

  listResources(request: ListResourcesRequest): Promise<ListResourcesResponse>;

  requestUpload(request: RequestUploadRequest): Promise<RequestUploadResponse>;

  completeUpload(request: CompleteUploadRequest): Promise<CompleteUploadResponse>;

  requestDownload(request: RequestDownloadRequest): Promise<RequestDownloadResponse>;

  deleteResource(request: DeleteResourceRequest): Promise<DeleteResourceResponse>;

  cleanupResource(request: CleanupResourceRequest): Promise<CleanupResourceResponse>;

  cleanupUpload(request: CleanupUploadRequest): Promise<CleanupUploadResponse>;
}

export interface CreateResourceRequest {
  courseId: string;
  ownerId: string;
  title: string;
  description?: string;
  chapterId?: string;
}

export interface ListResourcesRequest {
  courseId: string;
}

export interface ListResourcesResponse {
  resources: GetResourceResponse[];
}

export interface RequestUploadRequest {
  resourceId: string;
  filename: string;
  mimeType: string;
}

export interface RequestUploadResponse {
  uploadUrl: string;
  objectKey: string;
  expiresIn: number;
  uploadId: string;
}

export interface CompleteUploadRequest {
  uploadId: string;
}

export interface CompleteUploadResponse {
  resourceId: string;
  fileId: string;
  filename: string;
  mimeType: string;
  size: string;
  status: string;
}

export interface RequestDownloadRequest {
  resourceId: string;
}

export interface RequestDownloadResponse {
  downloadUrl: string;
  filename: string;
  mimeType: string;
  size: string;
  expiresIn: number;
}

export interface DeleteResourceRequest {
  resourceId: string;
}

export interface DeleteResourceResponse {
  resourceId: string;
  status: string;
}

export interface CleanupResourceRequest {
  resourceId: string;
}

export interface CleanupResourceResponse {
  resourceId: string;
  success: boolean;
}

export interface ResourceServiceClient {
  cleanupResource(request: CleanupResourceRequest): Observable<CleanupResourceResponse>;

  cleanupUpload(request: CleanupUploadRequest): Observable<CleanupUploadResponse>;
}

export interface CleanupUploadRequest {
  uploadId: string;
}

export interface CleanupUploadResponse {
  uploadId: string;
  success: boolean;
}
