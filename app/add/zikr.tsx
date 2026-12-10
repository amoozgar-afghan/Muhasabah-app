import { PresetPicker } from '@/components/manage/PresetPicker';
import { filterZikrPresets, ZIKR_CHIPS, type ZikrChip } from '@/domain/manage-presets';
import { ZIKR_PRESETS } from '@/domain/presets';

export default function AddZikrScreen() {
  return (
    <PresetPicker
      kind="zikr"
      chips={ZIKR_CHIPS}
      presets={ZIKR_PRESETS}
      filter={(chip, q) => filterZikrPresets(ZIKR_PRESETS, chip as ZikrChip, q)}
    />
  );
}
