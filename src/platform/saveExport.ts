import { Share } from 'react-native';

/** Hands the exported JSON to the phone's share sheet. */
export async function saveExport(title: string, json: string): Promise<void> {
  await Share.share({ title, message: json });
}
