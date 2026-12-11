-- CreateEnum
CREATE TYPE "ResourceStatus" AS ENUM ('PENDING_UPLOAD', 'AVAILABLE', 'DELETED');

-- CreateEnum
CREATE TYPE "FileKind" AS ENUM ('ORIGINAL', 'COMPRESSED', 'EXTRACTED_TEXT', 'SUMMARY', 'THUMBNAIL');

-- CreateEnum
CREATE TYPE "ProcessingType" AS ENUM ('PDF_EXTRACTION', 'PDF_SUMMARY', 'VIDEO_COMPRESSION');

-- CreateEnum
CREATE TYPE "ProcessingStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateTable
CREATE TABLE "resources" (
    "id" UUID NOT NULL,
    "courseId" UUID NOT NULL,
    "chapterId" UUID,
    "ownerId" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "status" "ResourceStatus" NOT NULL DEFAULT 'PENDING_UPLOAD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resource_files" (
    "id" UUID NOT NULL,
    "resourceId" UUID NOT NULL,
    "bucket" VARCHAR(255) NOT NULL,
    "objectKey" TEXT NOT NULL,
    "filename" VARCHAR(255) NOT NULL,
    "mimeType" VARCHAR(255) NOT NULL,
    "size" BIGINT NOT NULL,
    "kind" "FileKind" NOT NULL DEFAULT 'ORIGINAL',
    "checksum" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resource_files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "processing_tasks" (
    "id" UUID NOT NULL,
    "resourceId" UUID NOT NULL,
    "type" "ProcessingType" NOT NULL,
    "status" "ProcessingStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "idempotencyKey" TEXT NOT NULL,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "processing_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "resources_courseId_status_idx" ON "resources"("courseId", "status");

-- CreateIndex
CREATE INDEX "resources_chapterId_idx" ON "resources"("chapterId");

-- CreateIndex
CREATE INDEX "resources_ownerId_idx" ON "resources"("ownerId");

-- CreateIndex
CREATE INDEX "resource_files_resourceId_kind_idx" ON "resource_files"("resourceId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "resource_files_bucket_objectKey_key" ON "resource_files"("bucket", "objectKey");

-- CreateIndex
CREATE UNIQUE INDEX "processing_tasks_idempotencyKey_key" ON "processing_tasks"("idempotencyKey");

-- CreateIndex
CREATE INDEX "processing_tasks_resourceId_type_idx" ON "processing_tasks"("resourceId", "type");

-- CreateIndex
CREATE INDEX "processing_tasks_status_createdAt_idx" ON "processing_tasks"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "resource_files" ADD CONSTRAINT "resource_files_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "resources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "processing_tasks" ADD CONSTRAINT "processing_tasks_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "resources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
