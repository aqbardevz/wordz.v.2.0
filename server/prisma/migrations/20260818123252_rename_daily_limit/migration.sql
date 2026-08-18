-- Rename Device.dailyNewWordsLimit to Device.dailyWordsLimit.
-- Now caps the whole daily session (due + new), not just new words —
-- preserves existing values instead of a drop+recreate.
ALTER TABLE "Device" RENAME COLUMN "dailyNewWordsLimit" TO "dailyWordsLimit";
