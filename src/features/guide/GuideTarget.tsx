import React, { useEffect, useRef } from 'react';
import { View, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const registry = new Map<string, HostInstance>();

/** Marks a spot the guide can spotlight. Renders a plain View around its children. */
export function GuideTarget({
  id,
  children,
  style,
}: {
  id: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const ref = useRef<HostInstance>(null);
  useEffect(() => {
    const v = ref.current;
    if (v) registry.set(id, v);
    return () => {
      if (v && registry.get(id) === v) registry.delete(id);
    };
  }, [id]);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}

function measureOne(id: string): Promise<Rect | null> {
  const v = registry.get(id);
  if (!v) return Promise.resolve(null);
  return new Promise((resolve) => {
    v.measureInWindow((x, y, w, h) => resolve(w > 0 && h > 0 ? { x, y, w, h } : null));
  });
}

/** Window rect covering every target in `ids` (null when any is missing or not laid out). */
export async function measureTargets(ids: readonly string[]): Promise<Rect | null> {
  const rects = await Promise.all(ids.map(measureOne));
  if (rects.some((r) => !r)) return null;
  const rs = rects as Rect[];
  const x = Math.min(...rs.map((r) => r.x));
  const y = Math.min(...rs.map((r) => r.y));
  const right = Math.max(...rs.map((r) => r.x + r.w));
  const bottom = Math.max(...rs.map((r) => r.y + r.h));
  return { x, y, w: right - x, h: bottom - y };
}
