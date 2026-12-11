import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

type IconProps = { size?: number; color: string };

function Base({
  size = 21,
  color,
  sw = 1.9,
  children,
}: IconProps & { sw?: number; children: React.ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </Svg>
  );
}

export const Home = (p: IconProps) => (
  <Base {...p}><Path d="M4 10.5 12 4l8 6.5V20h-5v-5h-6v5H4z" /></Base>
);
export const ReportIcon = (p: IconProps) => (
  <Base {...p}><Path d="M5 20V11M12 20V4M19 20v-6" /></Base>
);
export const Crescent = (p: IconProps) => (
  <Base {...p} sw={2.1}><Path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z" /></Base>
);
export const QadaIcon = (p: IconProps) => (
  <Base {...p}><Path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><Path d="M3 3v5h5" /></Base>
);
export const ListIcon = (p: IconProps) => (
  <Base {...p}><Path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" /></Base>
);
export const Gear = (p: IconProps) => (
  <Base {...p} sw={1.8}>
    <Path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <Circle cx="16" cy="7" r="2" />
    <Circle cx="10" cy="17" r="2" />
  </Base>
);
export const Check = (p: IconProps) => (
  <Base {...p} sw={3.2}><Path d="M5 12l5 5L20 7" /></Base>
);
export const X = (p: IconProps) => (
  <Base {...p} sw={2.6}><Path d="M6 6l12 12M18 6 6 18" /></Base>
);
export const Mosque = (p: IconProps) => (
  <Base {...p} sw={2.2}><Path d="M5 21v-8a7 7 0 0 1 14 0v8M3 21h18M12 3v3M10 21v-3a2 2 0 0 1 4 0v3" /></Base>
);
export const Person = (p: IconProps) => (
  <Base {...p} sw={2.2}><Circle cx="12" cy="8" r="4" /><Path d="M4 21a8 8 0 0 1 16 0" /></Base>
);
export const Plus = (p: IconProps) => (
  <Base {...p} sw={2.2}><Path d="M12 5v14M5 12h14" /></Base>
);
export const Search = (p: IconProps) => (
  <Base {...p} sw={2}><Circle cx="11" cy="11" r="7" /><Path d="M20 20l-3.5-3.5" /></Base>
);
export const ChevronLeft = (p: IconProps) => (
  <Base {...p} sw={2.2}><Path d="M15 5l-7 7 7 7" /></Base>
);
export const ChevronRight = (p: IconProps) => (
  <Base {...p} sw={2.2}><Path d="M9 5l7 7-7 7" /></Base>
);
export const Lock = (p: IconProps) => (
  <Base {...p} sw={2}>
    <Path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
  </Base>
);
export const Bell = (p: IconProps) => (
  <Base {...p} sw={1.8}>
    <Path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
    <Path d="M10 20a2 2 0 0 0 4 0" />
  </Base>
);
export const Calendar = (p: IconProps) => (
  <Base {...p}><Path d="M8 3v4M16 3v4M4 10h16M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" /></Base>
);
export const Trash = (p: IconProps) => (
  <Base {...p}><Path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5" /></Base>
);
export const Undo = (p: IconProps) => (
  <Base {...p}><Path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></Base>
);
export const Pencil = (p: IconProps) => (
  <Base {...p}><Path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></Base>
);
