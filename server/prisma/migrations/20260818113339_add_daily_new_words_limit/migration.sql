-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Device" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "token" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dailyNewWordsLimit" INTEGER NOT NULL DEFAULT 15
);
INSERT INTO "new_Device" ("createdAt", "id", "token") SELECT "createdAt", "id", "token" FROM "Device";
DROP TABLE "Device";
ALTER TABLE "new_Device" RENAME TO "Device";
CREATE UNIQUE INDEX "Device_token_key" ON "Device"("token");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
