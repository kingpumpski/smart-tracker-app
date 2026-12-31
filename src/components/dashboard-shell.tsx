"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  Box,
  CircleHelp,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  RotateCcw,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/tracking", label: "Track a package", icon: PackageSearch },
  { href: "/dashboard/repacking", label: "Repacking requests", icon: RotateCcw },
];

export function DashboardShell({
  children,
  email,
}: {
  children: React.ReactNode;
  email: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const initials = email.split("@")[0]?.slice(0, 2) || "PO";

  async function signOut() {
    setLogoutError("");
    const { error } = await createClient().auth.signOut();
    if (error) {
      setLogoutError(error.message);
      return;
    }
    router.replace("/auth");
    router.refresh();
  }

  function navLinks(mobile = false) {
    return navigation.map(({ href, label, icon: Icon }) => {
      const active = href === "/dashboard"
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`);

      return (
        <Link
          aria-current={active ? "page" : undefined}
          className="portal-nav-link"
          href={href}
          key={href}
          onClick={() => mobile && setMobileMenuOpen(false)}
        >
          <Icon size={16} strokeWidth={1.8} />
          {label}
        </Link>
      );
    });
  }

  return (
    <div className="portal">
      <header className="portal-topbar">
        <Link className="portal-brand" href="/dashboard">
          <span className="portal-brand-icon"><Box size={19} /></span>
          <span className="portal-brand-text">
            <strong>P.O.G SMART TRACKER</strong>
            <span>Quality is our hallmark</span>
          </span>
        </Link>
        <div className="portal-user">
          <span className="portal-user-email">{email}</span>
          <span className="portal-avatar" aria-label={`Signed in as ${email}`}>{initials}</span>
          <button className="portal-logout" onClick={signOut} type="button">
            <LogOut size={14} /> <span>Sign out</span>
          </button>
        </div>
      </header>
      {logoutError && <p className="dashboard-error" role="alert">{logoutError}</p>}
      <div className="portal-layout">
        <aside className="portal-sidebar">
          <span className="sidebar-label">Workspace</span>
          <nav aria-label="Customer dashboard" className="portal-nav">{navLinks()}</nav>
          <div className="sidebar-help">
            <strong>Need a hand?</strong>
            <p>Find your way around package tracking and repacking.</p>
            <Link href="/dashboard/tracking"><CircleHelp size={13} /> Visit tracking <ArrowUpRight size={12} /></Link>
          </div>
        </aside>
        <div className="portal-mobile">
          <button
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            className="portal-mobile-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
          >
            {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
            <span>Menu</span>
          </button>
          {mobileMenuOpen && (
            <nav aria-label="Customer dashboard" className="portal-mobile-nav">
              {navLinks(true)}
            </nav>
          )}
        </div>
        <main className="portal-main">{children}</main>
      </div>
    </div>
  );
}
