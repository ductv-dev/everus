import { site } from "@/lib/site";

export function Wordmark() {
  return (
    <a className="wordmark" href="#trang-chu" aria-label="Everus – Trang chủ">
      {site.name}
      <svg viewBox="0 0 32 31" aria-hidden="true">
        <path d="M14 27C14 22 3 15 5 9C7 3 13 7 15 15C16 6 24 1 27 5C31 10 19 17 14 27Z" />
      </svg>
    </a>
  );
}

const paths = {
  arrow: <path d="M3 12h17m-7-7 7 7-7 7" />,
  external: <path d="M5 19 19 5M5 5h14v14" />,
  play: <><circle cx="12" cy="12" r="10" /><path d="m10 8 6 4-6 4Z" fill="currentColor" strokeWidth=".8" /></>,
  close: <path d="m5 5 14 14M5 19 19 5" />,
  menu: <path d="M2 6h20M2 12h20M2 18h20" />,
  chat: <path d="M6 19c-2-1.5-4-4-4-7.5C2 6 6.4 2 12 2s10 4 10 9.5S17.5 21 12 21c-1.4 0-2.5-.2-3.5-.6L3 22l1.8-4M8 11.5h.2m3.7 0h.2m3.7 0h.2" />,
  pen: <><path d="m4 20 3-10 8-3 2 2-3 8-10 3Zm0 0 6-6m3-7 4-4 4 4-4 4" /><circle cx="11" cy="13" r="1.4" /><path d="M5 2v5M2.5 4.5h5M19 16v6m-3-3h6" /></>,
  mobile: <><rect x="5.4" y="1.5" width="13.2" height="21" rx="2.3" /><path d="M10 4h4m-3.5 16h3M12 15c-1-1-4-2.6-4-5 0-2.3 3-3 4-.7 1-2.3 4-1.6 4 .7 0 2.4-3 4-4 5Z" /></>,
  approval: <><path d="M12 1.5c3 2.5 5.4 3 9 3.5 0 9-2.5 14-9 17.5C5.5 19 3 14 3 5c3.6-.5 6-1 9-3.5Z" /><path d="m8 12 2.8 2.8L16.5 9" /></>,
  send: <><path d="M2 10 22 2l-6 20-5.5-7.8L2 10ZM10.5 14.2 22 2M11 15l-2 5 4-2" /><path d="M4 3v4M2 5h4M19 18h4m-2-2v4" /></>,
  photo: <><rect x="2" y="4" width="20" height="16" rx="2" /><circle cx="8" cy="10" r="2" /><path d="m22 16-6-6-10 10" /></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18M9 15l2 2 4-4" /></>,
  heart: <path d="M12 21C9 18 2 14 2 8.8 2 3 9 1 12 7c3-6 10-4 10 1.8C22 14 15 18 12 21Z" />,
};

export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export function Rings() {
  return (
    <svg className="rings" viewBox="0 0 42 32" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="14" cy="19" r="10" />
      <circle cx="27" cy="19" r="10" />
      <path d="m10 5 2-3h5l2 3-5 4-4-4ZM10 5h9M32 2v6m-3-3h6" strokeLinejoin="round" />
    </svg>
  );
}
