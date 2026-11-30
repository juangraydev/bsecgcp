import type { ReactNode } from "react";
import Sidebar from "@/components/sidebar";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <div className="gamecp-shell"><Sidebar /><div className="gamecp-main">{children}</div></div>;
}
