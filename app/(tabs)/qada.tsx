import { router } from 'expo-router';
import { GuideTarget } from '@/features/guide/GuideTarget';
import { Pressable, ScrollView, View } from 'react-native';
import { Bar } from '@/components/Bar';
import { Card } from '@/components/Card';
import { Plus } from '@/components/icons';
import { ProgressRing } from '@/components/ProgressRing';
import { QadaRow } from '@/components/QadaRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StarWatermark } from '@/components/StarWatermark';
import { Body, BodyStrong, CardTitle, Meta } from '@/components/Text';
import { t } from '@/i18n/t';
import { useQadaSummary } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

export default function QadaScreen() {
  const { colors } = useTheme();
  const summary = useQadaSummary();
  const madeUp = useAppStore((s) => s.qadaMadeUp);
  const undo = useAppStore((s) => s.qadaUndo);
  const { prayers, items } = summary;
  const shownItems = items.filter((r) => r.owed > 0 || r.base + r.missed > 0);
  const allClear = prayers.totalOwed === 0 && !shownItems.some((r) => r.owed > 0);
  const pct = prayers.totalEver > 0 ? (100 * prayers.madeUp) / prayers.totalEver : 100;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScreenHeader
        title={t('tabs.qada')}
        overline={t('qada.sub')}
      />
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 140, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {allClear ? (
          <Card>
            <Body style={{ textAlign: 'center' }}>{t('qada.empty')}</Body>
          </Card>
        ) : null}

        <GuideTarget id="qada.prayers">
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View accessible accessibilityLabel={t('qada.ringLabel', { done: prayers.madeUp, total: prayers.totalEver })}>
              <ProgressRing pct={pct} size={104} stroke={10}>
                <BodyStrong color={prayers.totalOwed ? 'missed' : 'masjid'} style={{ fontSize: 30 }}>
                  {prayers.totalOwed}
                </BodyStrong>
                <Meta style={{ fontSize: 11 }}>{t('qada.prayersLeft')}</Meta>
              </ProgressRing>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <CardTitle>{t('qada.prayers')}</CardTitle>
              <Meta style={{ fontSize: 13, lineHeight: 19 }}>
                {t('qada.heroSub', { done: prayers.madeUp, total: prayers.totalEver })}
              </Meta>
            </View>
          </View>
          <View>
            {prayers.rows.map((r, i) => (
              <QadaRow
                key={r.target}
                row={r}
                variant="prayer"
                first={i === 0}
                onMadeUp={() => madeUp(r.target)}
                onUndo={() => undo(r.target)}
                onEdit={() => router.push({ pathname: '/qada-add', params: { target: r.target } })}
              />
            ))}
          </View>
        </Card>
        </GuideTarget>

        {shownItems.length > 0 ? (
          <>
            <CardTitle style={{ marginTop: 4 }}>{t('qada.otherDeeds')}</CardTitle>
            {shownItems.map((r) => (
              <Card key={r.target} style={{ paddingVertical: 4, gap: 4 }}>
                <QadaRow
                  row={r}
                  variant="item"
                  first
                  onMadeUp={() => madeUp(r.target)}
                  onUndo={() => undo(r.target)}
                  onEdit={() => router.push({ pathname: '/qada-add', params: { target: r.target } })}
                />
                <View style={{ paddingBottom: 10 }}>
                  <Bar
                    value={Math.min(r.madeUp, r.base + r.missed)}
                    max={Math.max(1, r.base + r.missed)}
                    color="masjid"
                    trackColor="qadaTrack"
                    height={6}
                  />
                </View>
              </Card>
            ))}
          </>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/qada-add')}
          style={{
            minHeight: 50,
            borderRadius: 16,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: colors.muted,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Plus size={18} color={colors.text} />
          <BodyStrong>{t('qada.addOlder')}</BodyStrong>
        </Pressable>
        <Meta style={{ textAlign: 'center', lineHeight: 18 }}>
          {t('qada.settingsNote')}{' '}
          <Meta color="brass" style={{ fontFamily: undefined }} onPress={() => router.push('/settings')}>
            {t('qada.settingsLink')}
          </Meta>
          .
        </Meta>
      </ScrollView>
    </View>
  );
}
