ALTER TABLE "jobs" ADD COLUMN "image_key" TEXT;
ALTER TABLE "applications" ADD COLUMN "document_keys" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
