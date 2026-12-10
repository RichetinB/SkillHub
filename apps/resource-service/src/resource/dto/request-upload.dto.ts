import {
  Equals,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import type { RequestUploadRequest } from '@skillhub/contracts';

export class RequestUploadDto implements RequestUploadRequest {
  @IsUUID()
  resourceId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  filename!: string;

  @Equals('application/pdf')
  mimeType!: string;
}
