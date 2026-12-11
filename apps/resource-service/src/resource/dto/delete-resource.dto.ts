import { IsUUID } from 'class-validator';

import type { DeleteResourceRequest } from '@skillhub/contracts';

export class DeleteResourceDto implements DeleteResourceRequest {
  @IsUUID()
  resourceId!: string;
}
