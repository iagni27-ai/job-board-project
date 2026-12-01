ALTER TABLE "users"
ADD COLUMN IF NOT EXISTS "is_active" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "users"
ALTER COLUMN "is_active" SET DEFAULT true;

UPDATE "users"
SET "is_active" = true
WHERE "is_active" IS NULL;

ALTER TABLE "users"
ALTER COLUMN "is_active" SET NOT NULL;

ALTER TABLE "applicant_profiles"
ADD COLUMN IF NOT EXISTS "avatar_key" TEXT;
