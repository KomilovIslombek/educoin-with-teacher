/*
  Warnings:

  - A unique constraint covering the columns `[name,branch_id]` on the table `groups` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "groups_name_branch_id_key" ON "groups"("name", "branch_id");
