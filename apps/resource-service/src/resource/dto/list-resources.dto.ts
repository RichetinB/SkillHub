import { IsUUID } from 'class-validator';
import type { ListResourcesRequest } from '@skillhub/contracts';

export class ListResourcesDto implements ListResourcesRequest {
  @IsUUID()
  courseId!: string;
}
