import { IsUUID } from 'class-validator';

import type { CompleteUploadRequest } from '@skillhub/contracts';

export class CompleteUploadDto implements CompleteUploadRequest {
  @IsUUID()
  uploadId!: string;
}
