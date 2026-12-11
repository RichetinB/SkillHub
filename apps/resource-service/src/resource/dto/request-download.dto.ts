import { IsUUID } from 'class-validator';

import type { RequestDownloadRequest } from '@skillhub/contracts';

export class RequestDownloadDto implements RequestDownloadRequest {
  @IsUUID()
  resourceId!: string;
}
