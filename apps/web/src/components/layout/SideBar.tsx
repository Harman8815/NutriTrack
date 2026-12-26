"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Utensils,
  Apple,
  Bookmark,
  ChartNoAxesCombined,
  Scale,
  Droplets,
  Activity,
  UserRound,
  Target,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{
    size?: number;
    strokeWidth?: number;
    className?: string;
  }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navigation: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Tracking",
    items: [
      { label: "Weight", href: "/health", icon: Scale },
      { label: "Water", href: "/fitness", icon: Droplets },
      { label: "Activity", href: "/activity", icon: Activity },
    ],
  },
  {
    label: "Nutrition",
    items: [
      { label: "Meal Log", href: "/nutrition", icon: Utensils },
      { label: "Foods", href: "/foods", icon: Apple },
      { label: "Saved", href: "/foods?filter=saved", icon: Bookmark },
      { label: "Analytics", href: "/analytics", icon: ChartNoAxesCombined },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Profile", href: "/profile", icon: UserRound },
      { label: "Goals", href: "/goals", icon: Target },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

interface SideBarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function SideBar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SideBarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    const baseHref = href.split("?")[0];
    if (baseHref === "/dashboard") return pathname === "/dashboard";
    if (href.includes("?")) return false;
    return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0b1020]/35 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-card transition-all duration-300 ${
          collapsed ? "w-[72px]" : "w-64"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 overflow-hidden"
            onClick={onCloseMobile}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue text-text-inverse">
              <Activity size={16} strokeWidth={2} />
            </div>
            {!collapsed && (
              <div className="flex flex-col leading-none">
                <span className="font-serif text-[15px] font-semibold tracking-tight text-text-deep">
                  HealthTrack
                </span>
                <span className="mt-0.5 text-[10px] font-medium text-text-muted">
                  Wellness analytics
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-md p-1.5 text-text-muted transition-colors hover:bg-section hover:text-text-deep lg:inline-flex"
          >
            {collapsed ? (
              <PanelLeftOpen size={17} />
            ) : (
              <PanelLeftClose size={17} />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-section hover:text-text-deep lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
          {navigation.map((group) => (
            <div key={group.label}>
              {!collapsed ? (
                <p className="mb-2 mt-1 px-3 text-[10px] font-semibold text-text-muted tracking-tight">
                  {group.label}
                </p>
              ) : (
                <div className="mx-auto mb-1 h-[1px] w-6 border-border" />
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onCloseMobile}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? "bg-brand-blue-soft text-brand-blue-dark"
                          : "text-text-muted hover:bg-section hover:text-text-deep"
                      } ${collapsed ? "justify-center px-2" : ""}`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={active ? 2 : 1.5}
                        className={`shrink-0 ${
                          active
                            ? "text-brand-blue-dark"
                            : "text-text-muted group-hover:text-text-deep"
                        }`}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <div className="mt-2">
            <Link
              href="/profile"
              onClick={onCloseMobile}
              className={`flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-section ${
                collapsed ? "justify-center" : ""
              }`}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-blue text-text-inverse text-xs font-semibold">
                H
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text-deep">
                    My Account
                  </p>
                  <p className="truncate text-[11px] text-text-muted">
                    Wellness plan
                  </p>
                </div>
              )}
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
