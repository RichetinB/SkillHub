import { IsUUID } from 'class-validator';
import type { CleanupUploadRequest } from '@skillhub/contracts';

export class CleanupUploadDto implements CleanupUploadRequest {
  @IsUUID()
  uploadId!: string;
}
