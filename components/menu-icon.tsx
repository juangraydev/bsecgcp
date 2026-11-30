import type { ReactNode } from "react";
import { navigation } from "@/lib/navigation";

type IconName = (typeof navigation)[number]["icon"] | (typeof navigation)[number]["items"][number]["icon"] | "dashboard" | "logout";

const icons: Record<IconName, ReactNode> = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  character: <><path d="m4 3 6 6-2 2-6-6zM14 13l7 7M4 20l5-5M14 9l6-6 2 2-6 6M3 16l5 5M16 16l5 5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
  server: <><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /><path d="M7 7.5h.01M7 16.5h.01M11 7.5h7M11 16.5h7" /></>,
  history: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  fix: <><path d="M14 6a5 5 0 0 0-6 6l-5 5a2 2 0 0 0 3 3l5-5a5 5 0 0 0 6-6l-3 3-3-3z" /></>,
  shield: <><path d="M12 3 20 6v5c0 5-3 8-8 10-5-2-8-5-8-10V6z" /><path d="m9 12 2 2 4-4" /></>,
  pin: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h.01M12 7h.01M15 7h.01M9 11h.01M12 11h.01M15 11h.01M9 15h.01M12 15h.01M15 15h.01M10 18h4" /></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>,
  ban: <><circle cx="12" cy="12" r="9" /><path d="M5.5 5.5l13 13" /></>,
  flag: <><path d="M5 21V4M5 4c5-3 8 3 14 0v10c-6 3-9-3-14 0" /></>,
  crown: <><path d="m3 7 4 4 5-7 5 7 4-4-2 11H5zM5 21h14" /></>,
  trophy: <><path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 14v5M8 20h8" /></>,
  activity: <><path d="M3 12h4l2-6 4 12 2-6h6" /></>,
  coin: <><circle cx="12" cy="12" r="9" /><path d="M15 9c-.5-1-1.6-1.5-3-1.5-1.7 0-3 1-3 2.2 0 3.3 6 1.3 6 4.6 0 1.2-1.3 2.2-3 2.2-1.4 0-2.5-.5-3-1.5M12 5.5v13" /></>,
  logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" /></>,
};

export default function MenuIcon({ name }: { name: IconName }) {
  return <svg className="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}
