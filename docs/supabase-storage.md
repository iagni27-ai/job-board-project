# Supabase Storage setup

The application stores database records in PostgreSQL through Prisma and file bytes in Supabase Storage.

1. In Supabase Dashboard, open **Storage** and create two buckets:
   - `job-images`: public bucket for job listing images.
   - `application-files`: private bucket for CVs and application attachments.
2. Set the bucket file limits to 5 MB for `job-images` and 10 MB for `application-files`. The API validates these limits too.
3. Add `SUPABASE_SERVICE_ROLE_KEY` to `.env` from **Project Settings > API**. Keep it server-only; never use a `NEXT_PUBLIC_` prefix or commit `.env`.
4. Stop the running Next.js server, then apply the Prisma change to the Supabase PostgreSQL database and regenerate Prisma Client:

   ```sh
   npx prisma migrate deploy
   npx prisma generate
   ```

5. Restart the Next.js server. Ensure the regular `DATABASE_URL`, Supabase URL and publishable/anon key are already set in `.env` as described in `.env.example`.

The server checks the user's session and role before upload. Application documents remain in the private bucket; download links are signed for 60 seconds and only issued to the applicant or the company that owns the job.
