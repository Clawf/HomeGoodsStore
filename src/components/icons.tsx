import type { ReactNode, SVGProps } from 'react';

/**
 * A small, consistent line-icon set (24x24, currentColor, round joins) plus the
 * product-type icons used by the placeholder tile. Keeping them inline avoids an
 * icon dependency and lets them inherit color/size from context.
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 20, children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M18 6L6 18M6 6l12 12" />
    </Svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 9l6 6 6-6" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 6L9 17l-5-5" />
    </Svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v1" />
    </Svg>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    </Svg>
  );
}

export function StarIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z" />
    </svg>
  );
}

export function HeartIcon({ filled = false, size = 20, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M20.8 6.6a5 5 0 0 0-7.1 0L12 8.3l-1.7-1.7a5 5 0 1 0-7.1 7.1l1.7 1.7L12 21l7.1-7.1 1.7-1.7a5 5 0 0 0 0-7.1z" />
    </svg>
  );
}

// --- Product-type icons for the placeholder tile ---------------------------

interface TypeIconDef {
  test: RegExp;
  paths: ReactNode;
}

const TYPE_ICONS: TypeIconDef[] = [
  { test: /lamp|light|lantern|sconce|pendant|chandelier/, paths: <path d="M9 18h6M10 21h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2h6c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" /> },
  { test: /chair|stool|bench|sofa|ottoman|seat/, paths: <path d="M6 11V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M5 11a2 2 0 0 1 2 2v3h10v-3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 19v2M18 19v2" /> },
  { test: /table|sideboard|desk|shelf|unit|cabinet|dresser|console/, paths: <path d="M3 9h18M5 9v11M19 9v11M4 9l2-4h12l2 4" /> },
  {
    test: /print|poster|canvas|triptych|hanging|framed|mirror|art/,
    paths: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="1" />
        <path d="M4 15l4-4 3 3 4-5 5 6" />
        <circle cx="9" cy="9" r="1.2" />
      </>
    ),
  },
  { test: /planter|vase|pot|watering|garden/, paths: <path d="M12 22V11M12 11c0-3-2-5-5-5 0 3 2 5 5 5zM12 13c0-3 2-6 6-6 0 3-2 6-6 6zM8 22h8" /> },
  { test: /rug|blanket|throw|towel|runner|cover|cushion|curtain|mat/, paths: <path d="M4 6h16v4H4zM4 10l3 10M20 10l-3 10M7 20h10" /> },
  { test: /bowl|dish|plate|platter|tray|carafe|tumbler|mug|cup|canister|jar|bottle/, paths: <path d="M6 8h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 8zM8 8V6a4 4 0 0 1 8 0v2" /> },
  { test: /book/, paths: <path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 0-2 2V4zM7 20a2 2 0 0 0-2 2" /> },
  { test: /candle/, paths: <path d="M9 10h6v10H9zM12 10V6M12 3c1.2 1 2 2 0 3.5C10 5 10.8 4 12 3z" /> },
  { test: /crate|bin|basket|box|rack|organizer|holder|hook|can|caddy/, paths: <path d="M3 8l9-5 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8" /> },
];

const DEFAULT_TYPE_PATHS = <path d="M3 8l9-5 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8" />;

export function ProductTypeIcon({ type, size = 34, ...props }: IconProps & { type: string }) {
  const match = TYPE_ICONS.find((icon) => icon.test.test(type));
  return (
    <Svg size={size} strokeWidth={1.5} {...props}>
      {match ? match.paths : DEFAULT_TYPE_PATHS}
    </Svg>
  );
}
