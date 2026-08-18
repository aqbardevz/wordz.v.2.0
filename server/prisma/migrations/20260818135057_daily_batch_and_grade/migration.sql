-- AlterTable
ALTER TABLE "Card" ADD COLUMN "lastGrade" TEXT;

-- CreateTable
CREATE TABLE "DailyBatchItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deviceId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "wordId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "DailyBatchItem_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "DailyBatchItem_deviceId_date_wordId_key" ON "DailyBatchItem"("deviceId", "date", "wordId");
