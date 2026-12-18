import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarBlank,
  CaretDown,
  CaretRight,
  CaretUp,
  ChartBar,
  ChatCircleDots,
  Handshake,
  House,
  Images,
  Lightning,
  SignOut,
  Wallet,
} from "@phosphor-icons/react";
import { useState } from "react";
import { cx } from "../utils/cx";
import { useStore } from "../context/StoreContext";

const SECTIONS = [
  {
    title: "OVERVIEW",
    items: [
      { to: "/dashboard/home", label: "Home", icon: House },
      { to: "/dashboard/bookings", label: "Bookings", icon: CalendarBlank },
      { to: "/dashboard/messages", label: "Messages", icon: ChatCircleDots },
      { to: "/dashboard/analytics", label: "Analytics", icon: ChartBar },
    ],
  },
  {
    title: "MAIN",
    items: [
      {
        to: "/dashboard/brands",
        label: "Brands & Work",
        icon: Handshake,
        badge: 3,
      },
      {
        to: "/dashboard/dm-automation",
        label: "DM Automation",
        icon: Lightning,
      },
      { to: "/dashboard/scheduling", label: "Scheduling Posts", icon: Images },
    ],
  },
  {
    title: "MORE",
    items: [
      { to: "/dashboard/wallet", label: "Wallet & Earnings", icon: Wallet },
      { to: "/dashboard/learn", label: "Learn & Earn", icon: BookOpen },
    ],
  },
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");

/** Sidebar — 266px, #F5F6F9 with #F0EEEB right border (identical across all booking frames) */
export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { state, signOut } = useStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const profile = state.session?.profile;
  const name = profile
    ? `${profile.firstName} ${profile.lastName}`
    : "Karina Dang";
  const email = state.session?.identifier ?? "karinadang.design@gmail.com";
  const handle = profile?.username || "aanya";

  return (
    <aside className="flex h-full w-[266px] shrink-0 flex-col gap-5 overflow-y-auto bg-white px-5 py-6 border-r border-[#F0EEEB]">
      <div className="flex items-center gap-2">
        <span className="size-6 rounded-md bg-ink" />
        <span className="text-base leading-6 font-semibold text-text">
          Creators.app
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <span className="pt-1 pb-1.5 text-xs leading-4 text-placeholder">
          YOUR WEBSITE
        </span>
        <Link
          to="/onboarding/website"
          className="flex h-14 items-center gap-2.5 rounded-xl border border-[#E3E0DB] px-3 font-manrope bg-[#FAFAF8] transition-colors hover:bg-[#fcfcfd]"
        >
          {profile?.photo ? (
            <img
              src={profile.photo}
              alt=""
              className="size-8 rounded-full object-cover"
            />
          ) : (
            <span className="grid size-8 place-items-center rounded-full bg-[#2b2b2b] text-xs font-semibold tracking-[0.01em] text-white">
              {initials(profile ? name : "Aanya Kapoor")}
            </span>
          )}
          <span className="flex-1 truncate text-[13px] font-medium text-text">
            creators.app/{handle}
          </span>
          <CaretRight size={16} className="text-muted" />
        </Link>
      </div>

      {SECTIONS.map((section) => (
        <nav key={section.title} className="flex flex-col gap-0.5">
          <span className="px-2.5 pt-1 pb-1.5 text-xs leading-4 text-placeholder">
            {section.title}
          </span>
          {section.items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cx(
                  "flex items-center justify-between rounded-lg px-2.5 text-base leading-6 text-text transition-colors",
                  isActive
                    ? "h-11 bg-[#F0EEEB] "
                    : "h-[42px] hover:bg-[#eceef3]",
                )
              }
            >
              <span className="flex items-center gap-2.5">
                <it.icon size={16} className="text-muted" />
                {it.label}
              </span>
              {it.badge && (
                <span className="grid size-[18px] place-items-center rounded-full bg-danger-2 text-xs leading-4 text-white">
                  {it.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      ))}

      <div className="relative mt-auto">
        {menuOpen && (
          <div className="anim-pop absolute inset-x-0 bottom-[70px] rounded-xl bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.14),inset_0_0_0_1px_var(--color-line)]">
            <button
              onClick={() => {
                signOut();
                navigate("/signin");
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-text hover:bg-subtle"
            >
              <SignOut size={16} /> Log out
            </button>
          </div>
        )}
        <button
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-[63px] w-full items-center gap-3 rounded-xl bg-white px-2.5 text-left font-manrope shadow-[inset_0_0_0_1px_var(--color-line)]"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-xs font-semibold tracking-[0.01em] text-white">
            {initials(name)}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm leading-6 font-semibold text-text">
              {name}
            </span>
            <span className="truncate text-[11px] leading-4 text-placeholder">
              {email}
            </span>
          </span>
          <span className="flex flex-col text-muted">
            <CaretUp size={14} />
            <CaretDown size={14} />
          </span>
        </button>
      </div>
    </aside>
  );
}
