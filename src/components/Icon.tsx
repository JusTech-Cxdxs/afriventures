// The site's own line icons, drawn on a 24-unit square.
const paths = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v10h5v-6h3v6h5V10",
  about: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5M12 8h.01",
  businesses: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  esg: "M5 19c0-9 6-14 15-14 0 9-5 15-14 14M5 19c3-5 6-7 10-9",
  news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4",
  careers: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  contact: "M4 6h16v12H4zM4 7l8 6 8-6",
  phone: "M6 4h4l1.5 4.5-2 1.5a12 12 0 0 0 4.5 4.500l1.5-2L20 14v4a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z",
  pin: "M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11ZM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.5 2",
  search: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM20 20l-4.700-4.700",
  close: "M6 6l12 12M18 6 6 18",
  chat: "M4 5h16v11H10l-5 4v-4H4z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  chevron: "M6 9l6 6 6-6",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.8 1.8M17.300 17.300l1.8 1.8M4.900 19.100l1.8-1.8M17.300 6.700l1.8-1.8",
  moon: "M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z",
  shield: "M12 3 4.5 6v5c0 5 3.2 8.4 7.5 10 4.3-1.6 7.5-5 7.5-10V6ZM9 12l2.2 2.2L15.5 10",
  screen: "M3 5h18v12H3zM9 21h6M12 17v4",
  whatsapp: "M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1ZM9 8.5c-.5 2.5 3.5 6.8 6.5 6.5l.8-1.6-2.3-1.1-.9 1c-1.3-.4-2.6-1.8-3-3l1-.9-1.1-2.3Z",
  bell: "M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 20.5a2.2 2.2 0 0 0 4 0",
  down: "M6 9l6 6 6-6",
  dashboard: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  inbox: "M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5",
  pages: "M7 3h8l4 4v14H7zM15 3v4h4M4 7v14h2M10 12h6M10 16h6",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01",
  badge: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM8.5 14 7 21l5-2.5 5 2.5-1.500-7",
  building: "M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4",
  menu: "M4 7h16M4 12h16M4 17h16",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  people: "M9 4a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7ZM3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14.500c2 .8 3 2.700 3 5.500",
  activity: "M3 12h4l2.500-7 5 14 2.500-7h4",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7",
  external: "M14 4h6v6M20 4l-9 9M18 14v5H5V6h5",
  signout: "M9 4H5v16h4M14 8l4 4-4 4M18 12H9",
  team: "M4 6h16v5H4zM4 13h16v5H4zM7 8.500h.01M7 15.500h.01",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}
