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
  Leaf,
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
  title: string;
  items: NavItem[];
}

const navigation: NavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Nutrition",
    items: [
      { label: "Daily Meal Log", href: "/nutrition", icon: Utensils },
      { label: "Food Database", href: "/foods", icon: Apple },
      { label: "Saved Meals", href: "/foods?filter=saved", icon: Bookmark },
    ],
  },
  {
    title: "Tracking",
    items: [
      {
        label: "Nutrition Analytics",
        href: "/analytics",
        icon: ChartNoAxesCombined,
      },
      { label: "Weight Tracking", href: "/health", icon: Scale },
      { label: "Water Tracking", href: "/fitness", icon: Droplets },
      { label: "Activity Tracking", href: "/activity", icon: Activity },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile", href: "/profile", icon: UserRound },
      { label: "Health Goals", href: "/goals", icon: Target },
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
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#1C1F1D]/30 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#E2DFD4] bg-[#FFFFFF] transition-all duration-200 ${
          collapsed ? "w-[76px]" : "w-64"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#E5E1D8] px-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 overflow-hidden"
            onClick={onCloseMobile}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#194C3B] text-white">
              <Leaf size={18} strokeWidth={2} />
            </div>
            {!collapsed && (
              <div className="flex flex-col leading-none">
                <span className="font-editorial text-[16px] font-semibold tracking-tight text-[#252B27]">
                  HealthTrack
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-[#777F77]">
                  Organic Wellness
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-md p-1.5 text-[#636B66] transition-colors hover:bg-[#F4F1EA] hover:text-[#1C1F1D] lg:inline-flex"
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
            className="rounded-md p-1.5 text-[#636B66] transition-colors hover:bg-[#F4F1EA] hover:text-[#1C1F1D] lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {navigation.map((group) => (
            <div key={group.title}>
              {!collapsed ? (
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8C948E]">
                  {group.title}
                </p>
              ) : (
                <div className="mx-auto mb-2 h-px w-6 bg-[#E5E1D8]" />
              )}

              <div className="space-y-0.5">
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
                      className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors ${
                        active
                          ? "bg-[#E9EEE5] text-[#194C3B]"
                          : "text-[#777F77] hover:bg-[#F6F4ED] hover:text-[#252B27]"
                      } ${collapsed ? "justify-center px-2" : ""}`}
                    >
                      <Icon
                        size={18}
                        strokeWidth={active ? 2 : 1.75}
                        className={
                          active
                            ? "shrink-0 text-[#1B4332]"
                            : "shrink-0 text-[#636B66] group-hover:text-[#1C1F1D]"
                        }
                      />
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Account Footer */}
        <div className="border-t border-[#E5E1D8] p-3">
          <Link
            href="/profile"
            onClick={onCloseMobile}
            className={`flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-[#F4F1EA] ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1B4332] text-xs font-semibold text-white">
              H
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#1C1F1D]">
                  My Account
                </p>
                <p className="truncate text-xs text-[#636B66]">Personal Plan</p>
              </div>
            )}
          </Link>
        </div>
      </aside>
    </>
  );
}
