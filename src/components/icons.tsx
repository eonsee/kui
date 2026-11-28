import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function base(props: IconProps) {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...props,
  };
}

export function Sun(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

export function Moon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

export function Menu(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 12h16" />
      <path d="M4 18h16" />
      <path d="M4 6h16" />
    </svg>
  );
}

export function Close(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function ArrowUp(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </svg>
  );
}

export function ChevronLeft(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronRight(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function Calendar(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}

export function Clock(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

export function Languages(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m5 8 6 6" />
      <path d="m4 14 6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="m22 22-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function Globe(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

export function Mail(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

export function XLogo(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

export function Xiaohongshu(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden {...props}>
      <path d="M6.33984 14.4578C6.44609 14.2266 6.53516 14.0266 6.63047 13.8297C6.84922 13.425 7.04453 13.0094 7.21953 12.5828C7.32266 12.1828 7.71328 11.9391 8.10078 12.0328C8.65703 12.0719 9.21641 12.0422 9.79766 12.0422V4.79531C9.40703 4.79531 9.02109 4.78125 8.63828 4.79531C8.37109 4.80937 8.27734 4.72187 8.28516 4.43594C8.30391 3.75 8.28516 3.06094 8.28516 2.34375H13.7133V4.00781C13.7133 4.79063 13.7133 4.79063 12.9539 4.79063H12.1914V12.0359H13.8383C14.5023 12.0359 14.5023 12.0359 14.5023 12.7328V14.1938C14.5023 14.3953 14.4523 14.4984 14.2336 14.4984C11.657 14.4938 9.08047 14.4906 6.50391 14.4922C6.44766 14.4859 6.39297 14.4734 6.33984 14.4578Z" />
      <path d="M7.36523 9.20919C7.02617 9.90919 6.72773 10.5342 6.41523 11.1483C6.35898 11.2201 6.27617 11.2608 6.18711 11.2623C5.43242 11.2623 4.67305 11.292 3.92148 11.2358C3.16836 11.1795 2.8668 10.6951 3.1668 9.95607C3.50898 9.10294 3.91992 8.27794 4.30117 7.44201C4.32461 7.38888 4.34336 7.33576 4.38867 7.21857C4.08398 7.21857 3.8168 7.22638 3.54961 7.21857C3.33242 7.22169 3.11523 7.20138 2.90273 7.15919C2.49648 7.11076 2.2043 6.73107 2.25117 6.30919C2.26055 6.22013 2.28555 6.13419 2.32461 6.05294C2.78242 4.95451 3.29492 3.87794 3.78867 2.79669C3.94961 2.44201 4.11836 2.09201 4.29961 1.74669C4.34648 1.65763 4.4543 1.54357 4.53711 1.54044C5.24336 1.52326 5.95117 1.53107 6.72148 1.53107C6.6543 1.70294 6.6168 1.82013 6.56523 1.92951C6.13242 2.83419 5.69961 3.73732 5.26367 4.63888C5.17617 4.82169 5.06992 5.01232 5.39805 5.15138C5.48555 4.68107 5.83867 4.76701 6.14805 4.76701H7.93242C7.85742 4.94513 7.80898 5.06857 7.7543 5.18732C7.2043 6.33888 6.64336 7.48107 6.10117 8.63107C5.87773 9.09982 5.95273 9.21388 6.47148 9.21857C6.73867 9.21076 7.00898 9.20919 7.36523 9.20919ZM6.39492 12.0436C5.97617 12.8826 5.60273 13.6373 5.21992 14.3873C5.17461 14.4514 5.10273 14.492 5.02617 14.4967C3.99961 14.4842 2.97148 14.4654 1.9418 14.4389C1.80117 14.417 1.66367 14.3811 1.5293 14.3295L2.1043 13.167C2.2918 12.7826 2.47461 12.3998 2.67617 12.0342C2.73086 11.9451 2.82148 11.8858 2.92305 11.8717C3.86523 11.9186 4.80742 11.9842 5.75117 12.042C5.94023 12.0514 6.11992 12.0436 6.39492 12.0436Z" />
    </svg>
  );
}

export function Github(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 .5C5.73.5.75 5.48.75 11.75c0 4.97 3.22 9.18 7.69 10.67.56.1.77-.24.77-.54 0-.27-.01-1.15-.02-2.09-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.72.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.24 1.16-3.03-.12-.29-.5-1.44.11-3 0 0 .95-.3 3.1 1.16.9-.25 1.86-.37 2.82-.38.96.01 1.92.13 2.82.38 2.15-1.46 3.1-1.16 3.1-1.16.61 1.56.23 2.71.11 3 .72.79 1.16 1.8 1.16 3.03 0 4.32-2.64 5.27-5.15 5.55.4.35.76 1.03.76 2.08 0 1.5-.01 2.72-.01 3.09 0 .3.2.65.78.54 4.47-1.49 7.68-5.7 7.68-10.67C23.25 5.48 18.27.5 12 .5Z" />
    </svg>
  );
}

