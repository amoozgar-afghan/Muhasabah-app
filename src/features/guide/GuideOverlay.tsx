import { router, usePathname } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Pressable, View, useWindowDimensions, type HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect as SvgRect } from 'react-native-svg';
import { Body, BodyStrong, Meta, Title } from '@/components/Text';
import { t } from '@/i18n/t';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { measureInWindow, measureTargets, type Rect } from './GuideTarget';
import { GUIDE_STEPS } from './steps';

const PAD = 6; // spotlight padding around the target
const GAP = 20; // between spotlight and the tooltip card
const POLL_MS = 120;
const POLL_MAX = 16;

function roundRect(r: Rect, radius: number): string {
  const { x, y, w, h } = r;
  const k = Math.max(0, Math.min(radius, w / 2, h / 2));
  return (
    `M${x + k} ${y}H${x + w - k}A${k} ${k} 0 0 1 ${x + w} ${y + k}V${y + h - k}` +
    `A${k} ${k} 0 0 1 ${x + w - k} ${y + h}H${x + k}A${k} ${k} 0 0 1 ${x} ${y + h - k}V${y + k}` +
    `A${k} ${k} 0 0 1 ${x + k} ${y}Z`
  );
}

const grow = (r: Rect, n: number): Rect => ({ x: r.x - n, y: r.y - n, w: r.w + 2 * n, h: r.h + 2 * n });
const same = (a: Rect | null, b: Rect | null) =>
  !!a && !!b && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && Math.abs(a.w - b.w) < 1 && Math.abs(a.h - b.h) < 1;

/** Root-level coach marks: dims the screen, spotlights one spot, shows the step card. */
export function GuideOverlay() {
  const step = useAppStore((s) => s.guideStep);
  if (step === null || !GUIDE_STEPS[step]) return null;
  return <GuideStepView key={step} index={step} />;
}

function GuideStepView({ index }: { index: number }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  // The app sits in a phone-width frame on desktop web, so size from our own layout.
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  const W = box?.width ?? win.width;
  const H = box?.height ?? win.height;
  const pathname = usePathname();
  const def = GUIDE_STEPS[index];
  const total = GUIDE_STEPS.length;
  const last = index === total - 1;

  const rootRef = useRef<HostInstance>(null);
  const [spot, setSpot] = useState<Rect | null>(null);
  const [dashed, setDashed] = useState<Rect | null>(null);
  const [settled, setSettled] = useState(false);
  const [cardH, setCardH] = useState(0);
  const [opacity] = useState(() => new Animated.Value(0));

  // Go to the step's screen once.
  const startPath = useRef(pathname);
  useEffect(() => {
    if (def.route === '/settings') {
      if (startPath.current !== '/settings') router.push('/settings');
    } else {
      if (startPath.current === '/settings') router.dismissTo('/(tabs)');
      router.navigate(def.route);
    }
  }, [def.route]);

  // Measure until the target stops moving (screen transitions), then show.
  useEffect(() => {
    let alive = true;
    let tries = 0;
    let prev: Rect | null = null;
    let timer: ReturnType<typeof setTimeout>;
    const origin = (): Promise<{ x: number; y: number }> =>
      rootRef.current ? measureInWindow(rootRef.current) : Promise.resolve({ x: 0, y: 0 });
    const tick = async () => {
      const [o, r, d] = await Promise.all([
        origin(),
        measureTargets(def.targets),
        def.dashed ? measureTargets([def.dashed]) : Promise.resolve(null),
      ]);
      if (!alive) return;
      const rel = (x: Rect | null) => (x ? { x: x.x - o.x, y: x.y - o.y, w: x.w, h: x.h } : null);
      const cur = rel(r);
      tries++;
      if ((cur && same(cur, prev)) || tries >= POLL_MAX) {
        setSpot(cur);
        setDashed(rel(d));
        setSettled(true);
        return;
      }
      prev = cur;
      timer = setTimeout(tick, POLL_MS);
    };
    timer = setTimeout(tick, POLL_MS);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [def]);

  useEffect(() => {
    if (settled && cardH > 0) {
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    }
  }, [settled, cardH, opacity]);

  const end = () => useAppStore.getState().endGuide();
  const next = () => {
    if (!last) {
      useAppStore.getState().setGuideStep(index + 1);
      return;
    }
    end();
    router.dismissTo('/(tabs)');
    router.navigate('/(tabs)');
  };

  // Android back skips the tour.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      useAppStore.getState().endGuide();
      return true;
    });
    return () => sub.remove();
  }, []);

  const hole = spot ? grow(spot, PAD) : null;
  const cardLeft = 20;
  const cardW = W - 40;
  let cardTop: number;
  let arrow: 'up' | 'down' | null = null;
  if (hole && hole.y + hole.h + GAP + cardH <= H - insets.bottom - 12) {
    cardTop = hole.y + hole.h + GAP;
    arrow = 'up';
  } else if (hole && hole.y - GAP - cardH >= insets.top + 12) {
    cardTop = hole.y - GAP - cardH;
    arrow = 'down';
  } else {
    cardTop = H - insets.bottom - 16 - cardH;
  }
  const arrowX = hole ? Math.max(20, Math.min(cardW - 36, hole.x + hole.w / 2 - cardLeft - 8)) : 0;

  const scrimPath = `M0 0H${W}V${H}H0Z` + (hole ? roundRect(hole, def.radius) : '');
  const k = `guide.steps.${def.key}`;

  return (
    <Animated.View
      ref={rootRef}
      collapsable={false}
      style={{ position: 'absolute', top: 0, start: 0, end: 0, bottom: 0, opacity }}
      onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      onStartShouldSetResponder={() => true}
      accessibilityViewIsModal
    >
      <Svg width={W} height={H} style={{ position: 'absolute', top: 0, left: 0 }} pointerEvents="none">
        <Path d={scrimPath} fill={colors.scrim} fillRule="evenodd" />
        {hole ? (
          <>
            <Path d={roundRect(grow(hole, 4.5), def.radius + 4.5)} fill="none" stroke={colors.brass} strokeOpacity={0.18} strokeWidth={5} />
            <Path d={roundRect(hole, def.radius)} fill="none" stroke={colors.brass} strokeWidth={2} />
          </>
        ) : null}
        {dashed ? (
          <SvgRect
            x={dashed.x - 4}
            y={dashed.y - 4}
            width={dashed.w + 8}
            height={dashed.h + 8}
            rx={18}
            fill="none"
            stroke={colors.brass}
            strokeWidth={1.5}
            strokeDasharray="6 5"
          />
        ) : null}
      </Svg>

      <View
        accessibilityRole="alert"
        accessibilityLabel={t('guide.stepLabel', { n: index + 1, total })}
        onLayout={(e) => setCardH(e.nativeEvent.layout.height)}
        style={{
          position: 'absolute',
          left: cardLeft,
          width: cardW,
          top: cardTop,
          backgroundColor: colors.card,
          borderWidth: 1.5,
          borderColor: colors.brass,
          borderRadius: 22,
          padding: 18,
          paddingBottom: 16,
          shadowColor: colors.scrim,
          shadowOpacity: 0.5,
          shadowRadius: 25,
          shadowOffset: { width: 0, height: 20 },
          elevation: 16,
        }}
      >
        {arrow ? (
          <View
            style={{
              position: 'absolute',
              left: arrowX,
              top: arrow === 'up' ? -8.5 : undefined,
              bottom: arrow === 'down' ? -8.5 : undefined,
              width: 16,
              height: 16,
              backgroundColor: colors.card,
              borderColor: colors.brass,
              borderTopWidth: arrow === 'up' ? 1.5 : 0,
              borderLeftWidth: arrow === 'up' ? 1.5 : 0,
              borderBottomWidth: arrow === 'down' ? 1.5 : 0,
              borderRightWidth: arrow === 'down' ? 1.5 : 0,
              transform: [{ rotate: '45deg' }],
            }}
          />
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }} accessible={false}>
            {GUIDE_STEPS.map((s, i) => (
              <View
                key={s.key}
                style={{
                  width: i === index ? 18 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: i <= index ? colors.brass : colors.empty,
                }}
              />
            ))}
          </View>
          <Meta style={{ fontWeight: '700' }}>{t('guide.stepOf', { n: index + 1, total })}</Meta>
        </View>
        <Title accessibilityRole="header" style={{ fontSize: 21, lineHeight: 25, marginTop: 12, marginBottom: 6 }}>
          {t(`${k}.title`)}
        </Title>
        <Body style={{ fontSize: 14, lineHeight: 21 }}>{t(`${k}.body`)}</Body>
        {def.hasNote ? (
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {def.dashed ? (
              <View
                style={{ width: 14, height: 14, marginTop: 3, borderRadius: 4, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.brass }}
              />
            ) : null}
            <Meta style={{ flex: 1, fontSize: 13, lineHeight: 19 }}>{t(`${k}.note`)}</Meta>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
          <Pressable
            accessibilityRole="button"
            onPress={end}
            style={{ minHeight: 44, paddingHorizontal: 6, justifyContent: 'center' }}
          >
            <BodyStrong color="muted">{t('guide.skip')}</BodyStrong>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={next}
            style={({ pressed }) => ({
              minHeight: 44,
              paddingHorizontal: 22,
              borderRadius: 14,
              backgroundColor: colors.brass,
              justifyContent: 'center',
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <BodyStrong color="onBrass" style={{ fontSize: 15, fontWeight: '800' }}>
              {t(last ? 'guide.finish' : 'guide.next')}
            </BodyStrong>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}
