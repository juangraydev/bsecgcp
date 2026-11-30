"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { navigation } from "@/lib/navigation";
import MenuIcon from "@/components/menu-icon";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<{ pathname: string; group: string | null } | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const activeGroup = navigation.find((group) => group.items.some((item) => item.href === pathname));
  const openGroup = expanded?.pathname === pathname ? expanded.group : activeGroup?.label ?? null;

  async function logout() {
    setError("");
    setLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setError("Unable to sign out. Please try again.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Link className="brand sidebar-brand" href="/dashboard" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">B</span><span>B-SECTOR <small>GAMECP</small></span>
        </Link>
        <button
          className="sidebar-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="sidebar-navigation"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span /><span /><span />
        </button>
      </div>
      <div id="sidebar-navigation" className={`sidebar-body ${menuOpen ? "sidebar-body-open" : ""}`}>
        <nav className="sidebar-nav" aria-label="GameCP navigation">
          <span className="sidebar-caption">MAIN MENU</span>
          <Link className={`sidebar-dashboard ${pathname === "/dashboard" ? "sidebar-link-active" : ""}`}
            href="/dashboard" aria-current={pathname === "/dashboard" ? "page" : undefined}
            onClick={() => setMenuOpen(false)}>
            <MenuIcon name="dashboard" /> Dashboard
          </Link>
          {navigation.map((group) => (
            <div className="sidebar-group" key={group.label}>
              <button
                className="sidebar-group-title"
                type="button"
                aria-expanded={openGroup === group.label}
                aria-controls={`sidebar-${group.label.toLowerCase()}`}
                onClick={() => setExpanded({ pathname, group: openGroup === group.label ? null : group.label })}
              >
                <span className="sidebar-group-label"><MenuIcon name={group.icon} />{group.label}</span><span className="sidebar-chevron" aria-hidden="true" />
              </button>
              <div id={`sidebar-${group.label.toLowerCase()}`} hidden={openGroup !== group.label}>
                {group.items.map((item) => (
                  <Link
                    className={`sidebar-link ${pathname === item.href ? "sidebar-link-active" : ""}`}
                    href={item.href}
                    key={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    <MenuIcon name={item.icon} />{item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          {error && <p className="sidebar-error" role="alert">{error}</p>}
          <button className="sidebar-logout" type="button" onClick={logout} disabled={loggingOut}>
            <MenuIcon name="logout" /> {loggingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      </div>
    </aside>
  );
}
