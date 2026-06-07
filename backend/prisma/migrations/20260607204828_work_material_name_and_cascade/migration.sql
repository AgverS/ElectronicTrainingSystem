-- DropForeignKey
ALTER TABLE "WorkMaterial" DROP CONSTRAINT "WorkMaterial_workId_fkey";

-- AlterTable
ALTER TABLE "WorkMaterial" ADD COLUMN     "name" TEXT;

-- AddForeignKey
ALTER TABLE "WorkMaterial" ADD CONSTRAINT "WorkMaterial_workId_fkey" FOREIGN KEY ("workId") REFERENCES "SubjectWork"("id") ON DELETE CASCADE ON UPDATE CASCADE;
