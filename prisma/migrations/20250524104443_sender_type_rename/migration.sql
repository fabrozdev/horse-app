/*
  Warnings:

  - The values [USER,AI,SYSTEM] on the enum `SenderType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "SenderType_new" AS ENUM ('user', 'assistant', 'system');
ALTER TABLE "Message" ALTER COLUMN "sender" TYPE "SenderType_new" USING ("sender"::text::"SenderType_new");
ALTER TYPE "SenderType" RENAME TO "SenderType_old";
ALTER TYPE "SenderType_new" RENAME TO "SenderType";
DROP TYPE "SenderType_old";
COMMIT;
