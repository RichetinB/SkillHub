export const RESOURCE_QUEUE = 'resource';

export const RESOURCE_CLEANUP_JOB = 'resource.cleanup';
export const UPLOAD_CLEANUP_JOB = 'upload.cleanup';

export interface ResourceCleanupJobData {
  resourceId: string;
}

export interface UploadCleanupJobData {
  uploadId: string;
}

export type ResourceJobData = ResourceCleanupJobData | UploadCleanupJobData;
