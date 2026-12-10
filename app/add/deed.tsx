import { PresetPicker } from '@/components/manage/PresetPicker';
import { DEED_CHIPS, filterDeedPresets, type DeedChip } from '@/domain/manage-presets';
import { DEED_PRESETS } from '@/domain/presets';

export default function AddDeedScreen() {
  return (
    <PresetPicker
      kind="deed"
      chips={DEED_CHIPS}
      presets={DEED_PRESETS}
      filter={(chip, q) => filterDeedPresets(DEED_PRESETS, chip as DeedChip, q)}
    />
  );
}
