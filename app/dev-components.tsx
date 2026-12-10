import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { ArchCard } from '@/components/ArchCard';
import { Bar } from '@/components/Bar';
import { Card } from '@/components/Card';
import { CheckCircle } from '@/components/CheckCircle';
import * as I from '@/components/icons';
import { Pill } from '@/components/Pill';
import { ProgressRing } from '@/components/ProgressRing';
import { SavedPill } from '@/components/SavedPill';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Segmented } from '@/components/Segmented';
import { Sheet } from '@/components/Sheet';
import { Star } from '@/components/Star';
import { StarWatermark } from '@/components/StarWatermark';
import { StepDots } from '@/components/StepDots';
import { Arabic, Big, Body, BodyStrong, CardTitle, Meta, Tag, Title } from '@/components/Text';
import { Toggle } from '@/components/Toggle';
import { showToast } from '@/components/Toast';
import { dark, fonts, light, radius, space } from '@/theme/tokens';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

function Gallery({ onToggle }: { onToggle: () => void }) {
  const { colors, scheme } = useTheme();
  const [on, setOn] = useState(true);
  const [t0] = useState(() => Date.now());
  const [seg, setSeg] = useState('a');
  const [pillSeg, setPillSeg] = useState('week');
  const [checked, setChecked] = useState(true);
  const iconList = Object.entries(I);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScrollView contentContainerStyle={{ paddingBottom: 120, gap: 16 }}>
        <ScreenHeader
          overline="Dev gallery"
          title="Components"
          right={
            <Pressable
              onPress={onToggle}
              accessibilityRole="button"
              accessibilityLabel="Switch palette"
              style={{ minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' }}
            >
              <BodyStrong color="brass">{scheme === 'dark' ? 'Dark' : 'Light'}</BodyStrong>
            </Pressable>
          }
        />
        <View style={{ paddingHorizontal: 20, gap: 16 }}>
          <Card>
            <Title>Title 30</Title>
            <CardTitle>Card title 18</CardTitle>
            <Big>56</Big>
            <Body>Body 14 semibold</Body>
            <BodyStrong>Body strong 14 bold</BodyStrong>
            <Meta>Meta 12 muted</Meta>
            <Tag>Tag obligatory</Tag>
            <Arabic>سُبْحَانَ اللَّهِ وَبِحَمْدِهِ</Arabic>
          </Card>
          <Card>
            <CardTitle>Pills</CardTitle>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              <Pill label="Obligatory" variant="obligatory" />
              <Pill label="Extra" variant="extra" />
              <Pill label="Planned" variant="planned" />
              <Pill label="Saved" variant="saved" />
              <Pill label="Neutral" variant="neutral" />
            </View>
            <View style={{ marginTop: 12, alignSelf: 'flex-start' }}>
              <SavedPill at={t0} />
            </View>
            <View style={{ marginTop: 8, alignSelf: 'flex-start' }}>
              <SavedPill at={t0 - 3600_000} />
            </View>
          </Card>
          <Card>
            <CardTitle>Controls</CardTitle>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 12 }}>
              <Toggle value={on} onChange={setOn} accessibilityLabel="Demo toggle" />
              <Toggle value={false} onChange={() => {}} accessibilityLabel="Off" />
              <Toggle value disabled onChange={() => {}} accessibilityLabel="Disabled" />
              <Pressable onPress={() => setChecked(!checked)} accessibilityRole="checkbox" accessibilityState={{ checked }}>
                <CheckCircle checked={checked} />
              </Pressable>
              <CheckCircle checked={false} />
            </View>
            <Segmented
              variant="underline"
              value={seg}
              onChange={setSeg}
              options={[{ key: 'a', label: 'Obligatory' }, { key: 'b', label: 'Extra' }]}
            />
            <View style={{ height: 12 }} />
            <Segmented
              variant="pill"
              value={pillSeg}
              onChange={setPillSeg}
              options={[{ key: 'week', label: 'Week' }, { key: 'month', label: 'Month' }, { key: 'custom', label: 'Custom' }]}
            />
          </Card>
          <Card>
            <CardTitle>Progress</CardTitle>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 12 }}>
              <ProgressRing pct={72}><Big style={{ fontSize: 24 }}>72</Big></ProgressRing>
              <View style={{ flex: 1, gap: 10 }}>
                <Bar value={3} max={5} />
                <Bar value={2} max={7} color="masjid" />
                <Bar value={5} max={9} color="missed" trackColor="qadaTrack" height={6} />
              </View>
            </View>
            <StepDots done={2} total={5} />
          </Card>
          <Card>
            <CardTitle>Stars and icons</CardTitle>
            <View style={{ flexDirection: 'row', gap: 12, marginVertical: 12, alignItems: 'center' }}>
              <Star size={40} fill={colors.brass} />
              <Star size={40} stroke={colors.brass} strokeWidth={0.8} dashed />
              <Star size={20} fill={colors.masjid} />
              <Star size={20} fill={colors.alone} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
              {iconList.map(([name, Icon]) => (
                <View key={name} accessibilityLabel={name}>
                  <Icon size={24} color={colors.text} />
                </View>
              ))}
            </View>
          </Card>
          <ArchCard>
            <CardTitle>Plan for tomorrow</CardTitle>
            <Meta>Arch card content sits under the arch.</Meta>
          </ArchCard>
          <Card>
            <Pressable
              onPress={() => showToast('Day complete')}
              accessibilityRole="button"
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <BodyStrong color="brass">Show toast</BodyStrong>
            </Pressable>
          </Card>
          <View style={{ height: 360, borderRadius: radius.sheet, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
            <Sheet title="Sheet title" footer={<Meta>Footer area</Meta>}>
              <Body>Sheet content wrapper.</Body>
            </Sheet>
          </View>
          <Meta>
            tokens: space {Object.values(space).join('/')} · font {fonts.title} · palettes {Object.keys(dark).length}/
            {Object.keys(light).length}
          </Meta>
        </View>
      </ScrollView>
    </View>
  );
}

export default function DevComponents() {
  const [scheme, setScheme] = useState<'dark' | 'light'>('dark');
  return (
    <ThemeProvider forceScheme={scheme}>
      <Gallery onToggle={() => setScheme((s) => (s === 'dark' ? 'light' : 'dark'))} />
    </ThemeProvider>
  );
}
