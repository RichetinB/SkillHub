import { IsUUID } from 'class-validator';

import type { CleanupResourceRequest } from '@skillhub/contracts';

export class CleanupResourceDto implements CleanupResourceRequest {
  @IsUUID()
  resourceId!: string;
}
