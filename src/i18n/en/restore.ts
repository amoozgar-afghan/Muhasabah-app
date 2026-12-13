export default {
  title: 'Restore from backup',
  intro: 'Paste the text you saved with "Export my data". Everything in the app now will be replaced by the backup.',
  placeholder: 'Paste your backup here',
  pickFile: 'Choose backup file',
  restore: 'Restore',
  found: 'Backup found: {items} items, {days} days of records.',
  confirmTitle: 'Replace your data?',
  confirmBody: 'Everything in the app now is replaced by this backup. This cannot be undone.',
  done: 'Backup restored',
  errors: {
    empty: 'Paste a backup first.',
    invalid: "This doesn't look like a complete backup. Copy the whole text and try again.",
    notMuhasabah: 'This text is not a Muhasabah backup.',
    newer: 'This backup comes from a newer version of the app. Update the app first.',
  },
} as const;
