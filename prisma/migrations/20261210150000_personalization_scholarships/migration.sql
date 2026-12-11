ALTER TABLE "Profile" ADD COLUMN "needsScholarship" BOOLEAN;

CREATE TABLE "Scholarship" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "universityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "coverageType" TEXT NOT NULL,
    "coveragePercent" REAL,
    "coverageText" TEXT NOT NULL,
    "eligibilityText" TEXT NOT NULL,
    "criteria" TEXT NOT NULL DEFAULT '{}',
    "deadline" DATETIME,
    "sourceUrl" TEXT NOT NULL,
    "lastVerifiedAt" DATETIME NOT NULL,
    "academicYear" TEXT,
    CONSTRAINT "Scholarship_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Scholarship_universityId_name_key" ON "Scholarship"("universityId", "name");
CREATE INDEX "Scholarship_deadline_idx" ON "Scholarship"("deadline");
