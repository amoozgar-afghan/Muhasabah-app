/** Native: no file picker (the backup is pasted as text). */
export const CAN_PICK_FILE = false;
export async function pickBackupFile(): Promise<string | null> {
  return null;
}
