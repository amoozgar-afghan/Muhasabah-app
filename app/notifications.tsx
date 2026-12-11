import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polygon } from 'react-native-svg';
import { Card } from '@/components/Card';
import { Bell, Calendar, ChevronLeft, Crescent, QadaIcon, ReportIcon } from '@/components/icons';
import { StarWatermark } from '@/components/StarWatermark';
import { Body, Meta, Title } from '@/components/Text';
import { formatShort, toKey } from '@/domain/dates';
import type { InboxEntry } from '@/domain/inbox';
import { formatTime } from '@/domain/manage-settings';
import type { PrayerName } from '@/domain/types';
import { t } from '@/i18n/t';
import { useInbox } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { STAR_POINTS } from '@/theme/tokens';

function joinNames(names: PrayerName[]): string {
  const list = names.map((p) => t(`prayers.${p}`));
  if (list.length <= 1) return list[0] ?? '';
  const head = list.slice(0, -1).join(', ');
  return t('notifications.and', { a: head, b: list[list.length - 1] });
}

function describe(e: InboxEntry): { title: string; body: string } {
  switch (e.kind) {
    case 'nightly':
      return {
        title: t('notifications.nightly.title'),
        body:
          e.missing.length === 0
            ? t('notifications.nightly.bodyAll')
            : t('notifications.nightly.bodyMissing', { prayers: joinNames(e.missing) }),
      };
    case 'plan':
      return {
        title:
          e.titles.length === 1
            ? t('notifications.plan.title', { title: e.titles[0] })
            : t('notifications.plan.titleMany', { n: e.titles.length }),
        body: t('notifications.plan.body'),
      };
    case 'week':
      return {
        title: t('notifications.week.title'),
        body: t('notifications.week.body', { prayed: e.prayed, possible: e.possible }),
      };
    case 'qada':
      return {
        title: e.owed === 1 ? t('notifications.qada.titleOne') : t('notifications.qada.title', { n: e.owed }),
        body: t('notifications.qada.body'),
      };
    case 'streak':
      return { title: t('notifications.streak.title', { n: e.nights }), body: t('notifications.streak.body') };
  }
}

function EntryIcon({ kind }: { kind: InboxEntry['kind'] }) {
  const { colors } = useTheme();
  const c = colors.brass;
  switch (kind) {
    case 'nightly':
      return <Crescent size={19} color={c} />;
    case 'plan':
      return <Calendar size={19} color={c} />;
    case 'week':
      return <ReportIcon size={19} color={c} />;
    case 'qada':
      return <QadaIcon size={19} color={c} />;
    case 'streak':
      return (
        <Svg width={19} height={19} viewBox="0 0 24 24">
          <Polygon points={STAR_POINTS} fill="none" stroke={c} strokeWidth={1.8} />
        </Svg>
      );
  }
}

function EntryCard({
  entry,
  unread,
  isToday,
  action,
}: {
  entry: InboxEntry;
  unread: boolean;
  isToday: boolean;
  action?: { label: string; onPress: () => void };
}) {
  const { colors, fonts } = useTheme();
  const { title, body } = describe(entry);
  const when = isToday
    ? formatTime(new Date(entry.at).getHours(), new Date(entry.at).getMinutes())
    : formatShort(entry.date);
  const label = `${unread ? `${t('notifications.unread')}. ` : ''}${title}. ${body}. ${when}`;

  return (
    <View
      accessible={!action}
      accessibilityLabel={label}
      style={{
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        paddingVertical: 14,
        paddingHorizontal: 16,
        flexDirection: 'row',
        gap: 12,
      }}
    >
      <View style={{ opacity: unread ? 1 : 0.6, flexDirection: 'row', gap: 12, flex: 1 }}>
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <View style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0, backgroundColor: colors.brass, opacity: 0.12 }} />
          <EntryIcon kind={entry.kind} />
        </View>
        <View style={{ flex: 1, paddingEnd: 10 }}>
          <Text style={{ fontFamily: unread ? fonts.bold : fonts.semibold, fontSize: 14.5, color: colors.text }}>
            {title}
          </Text>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 13, lineHeight: 19, color: colors.muted, marginTop: 3 }}>
            {body}
          </Text>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 11.5, color: colors.muted, marginTop: 6 }}>{when}</Text>
          {action ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={action.onPress}
              hitSlop={{ top: 4, bottom: 4 }}
              style={{
                alignSelf: 'flex-start',
                minHeight: 36,
                marginTop: 10,
                paddingHorizontal: 16,
                borderRadius: 12,
                backgroundColor: colors.brass,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontFamily: fonts.extrabold, fontSize: 13, color: colors.onBrass }}>{action.label}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
      {unread ? (
        <View
          accessibilityLabel={t('notifications.unread')}
          style={{
            position: 'absolute',
            top: 18,
            end: 16,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.brass,
          }}
        />
      ) : null}
    </View>
  );
}

export default function NotificationsScreen() {
  const { colors, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  const { entries, unread, now } = useInbox();
  const readAt = useAppStore((s) => s.inboxReadAt);

  useEffect(() => {
    return () => useAppStore.getState().markInboxRead(Date.now());
  }, []);

  const todayKey = toKey(new Date(now));
  const todays = entries.filter((e) => e.date === todayKey);
  const earlier = entries.filter((e) => e.date !== todayKey);
  const newestNightlyId = todays.find((e) => e.kind === 'nightly')?.id;

  const actionFor = (e: InboxEntry): { label: string; onPress: () => void } | undefined => {
    if (e.kind === 'nightly' && e.id === newestNightlyId) {
      return { label: t('notifications.openMuhasabah'), onPress: () => router.navigate('/(tabs)/muhasabah') };
    }
    if (e.kind === 'week') return { label: t('notifications.openReport'), onPress: () => router.navigate('/(tabs)/report') };
    if (e.kind === 'qada') return { label: t('notifications.openQada'), onPress: () => router.navigate('/(tabs)/qada') };
    return undefined;
  };

  const renderGroup = (label: string, list: InboxEntry[], isToday: boolean) =>
    list.length === 0 ? null : (
      <View key={label} style={{ gap: 10 }}>
        <Meta style={{ fontFamily: fonts.extrabold, fontSize: 12, letterSpacing: 1, paddingStart: 4 }}>{label}</Meta>
        {list.map((e) => (
          <EntryCard key={e.id} entry={e} unread={e.at > readAt} isToday={isToday} action={actionFor(e)} />
        ))}
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingTop: insets.top + 10,
          paddingHorizontal: 20,
          paddingBottom: 12,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('settings.back')}
          onPress={() => router.back()}
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ChevronLeft color={colors.text} />
        </Pressable>
        <Title accessibilityRole="header" style={{ fontSize: 24, flex: 1 }}>
          {t('notifications.title')}
        </Title>
        {unread > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('notifications.markAllRead')}
            onPress={() => useAppStore.getState().markInboxRead(Date.now())}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={{ fontFamily: fonts.extrabold, fontSize: 13, color: colors.brass }}>
              {t('notifications.markAllRead')}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {entries.length === 0 ? (
          <Card style={{ alignItems: 'center', gap: 10 }}>
            <Bell size={24} color={colors.muted} />
            <Body color="muted" style={{ textAlign: 'center' }}>
              {t('notifications.empty')}
            </Body>
          </Card>
        ) : (
          <>
            {renderGroup(t('notifications.today'), todays, true)}
            {renderGroup(t('notifications.earlier'), earlier, false)}
          </>
        )}

        <Text
          style={{
            fontFamily: fonts.semibold,
            fontSize: 12.5,
            lineHeight: 19,
            color: colors.muted,
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          {t('notifications.footer')}{' '}
          <Text
            accessibilityRole="link"
            onPress={() => router.push('/settings')}
            style={{ fontFamily: fonts.bold, color: colors.brass }}
          >
            {t('notifications.changeTimes')}
          </Text>
        </Text>
      </ScrollView>
    </View>
  );
}
