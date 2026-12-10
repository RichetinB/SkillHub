import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class CreateResourceDto {
  @IsUUID()
  courseId!: string;

  @IsOptional()
  @IsUUID()
  chapterId?: string;

  @IsUUID()
  ownerId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;
}
