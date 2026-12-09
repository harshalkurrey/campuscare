/*
  Warnings:

  - Added the required column `recoveryCode` to the `Complaint` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Attachment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "complaintId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Attachment_complaintId_fkey" FOREIGN KEY ("complaintId") REFERENCES "Complaint" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Complaint" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "complaintCode" TEXT NOT NULL,
    "trackingSecret" TEXT NOT NULL,
    "recoveryCode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "slaDeadline" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isSensitive" BOOLEAN NOT NULL DEFAULT false,
    "resolutionNote" TEXT,
    "resolvedAt" DATETIME,
    "appealReason" TEXT,
    "appealedAt" DATETIME,
    "studentId" TEXT NOT NULL,
    "assignedToId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Complaint_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Complaint_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Complaint" ("appealReason", "appealedAt", "assignedToId", "category", "complaintCode", "createdAt", "department", "description", "id", "isSensitive", "priority", "resolutionNote", "resolvedAt", "status", "studentId", "title", "trackingSecret", "updatedAt") SELECT "appealReason", "appealedAt", "assignedToId", "category", "complaintCode", "createdAt", "department", "description", "id", "isSensitive", "priority", "resolutionNote", "resolvedAt", "status", "studentId", "title", "trackingSecret", "updatedAt" FROM "Complaint";
DROP TABLE "Complaint";
ALTER TABLE "new_Complaint" RENAME TO "Complaint";
CREATE UNIQUE INDEX "Complaint_complaintCode_key" ON "Complaint"("complaintCode");
CREATE UNIQUE INDEX "Complaint_recoveryCode_key" ON "Complaint"("recoveryCode");
CREATE INDEX "Complaint_studentId_idx" ON "Complaint"("studentId");
CREATE INDEX "Complaint_assignedToId_idx" ON "Complaint"("assignedToId");
CREATE INDEX "Complaint_department_idx" ON "Complaint"("department");
CREATE INDEX "Complaint_status_idx" ON "Complaint"("status");
CREATE INDEX "Complaint_priority_idx" ON "Complaint"("priority");
CREATE INDEX "Complaint_slaDeadline_idx" ON "Complaint"("slaDeadline");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Attachment_complaintId_idx" ON "Attachment"("complaintId");
