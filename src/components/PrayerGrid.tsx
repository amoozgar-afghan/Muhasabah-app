import { format } from 'date-fns';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { fromKey } from '@/domain/dates';
import type { Report } from '@/domain/report';
import { PRAYERS } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Body, Meta } from './Text';

/**
 * Prayer x day grid. 7 days or fewer = stretched columns; longer ranges = compact dots, scrolls sideways.
 * In a week that holds the journey start, the days before it are shown faded and dashed ("not started").
 */
export function PrayerGrid({ report }: { report: Report }) {
  const { colors } = useTheme();
  const pre = report.preStart.length + report.days.length <= 7 ? report.preStart : [];
  const cols = [...pre, ...report.days];
  const n = report.days.length;
  const compact = n > 7;
  const cell = compact ? 14 : 0;
  const gap = compact ? 4 : 5;

  const header = (
    <View style={{ flexDirection: 'row', gap, height: 16 }}>
      {cols.map((d, i) => (
        <View key={d} style={[compact ? { width: cell } : { flex: 1 }, i < pre.length && { opacity: 0.45 }]}>
          <Meta style={{ fontSize: compact ? 8 : 10, textAlign: 'center' }}>
            {compact ? format(fromKey(d), 'd') : format(fromKey(d), 'EEEEE')}
          </Meta>
        </View>
      ))}
    </View>
  );
  const rows = PRAYERS.map((p) => (
    <View
      key={p}
      accessible
      accessibilityLabel={t('report.gridRow', { prayer: t(`prayers.${p}`), n: report.prayers.missedBy[p] })}
      style={{ flexDirection: 'row', gap, height: 18, alignItems: 'center' }}
    >
      {pre.map((d) => (
        <View
          key={d}
          style={{
            flex: 1,
            height: 18,
            borderRadius: 9,
            borderWidth: 1,
            borderStyle: 'dashed',
            borderColor: colors.uncheck,
            opacity: 0.45,
          }}
        />
      ))}
      {report.prayers.grid[p].map((s, i) => (
        <View
          key={i}
          style={[
            compact ? { width: cell, height: cell, borderRadius: cell / 2 } : { flex: 1, height: 18, borderRadius: 9 },
            { backgroundColor: s ? colors[s] : colors.emptyCell },
          ]}
        />
      ))}
    </View>
  ));
  const labels = (
    <View style={{ width: 64, gap: 6 }}>
      <View style={{ height: 16 }} />
      {PRAYERS.map((p) => (
        <View key={p} style={{ height: 18, justifyContent: 'center' }}>
          <Body style={{ fontSize: 12 }} numberOfLines={1}>{t(`prayers.${p}`)}</Body>
        </View>
      ))}
    </View>
  );
  const body = (
    <View style={{ gap: 6 }}>
      {header}
      {rows}
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {labels}
      {compact ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
          {body}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{body}</View>
      )}
    </View>
  );
}
