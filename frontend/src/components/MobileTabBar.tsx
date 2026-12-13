import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const mapIcon = (
  <Glyph>
    <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
    <path d="M9 4v14M15 6v14" />
  </Glyph>
);

const roadsIcon = (
  <Glyph>
    <path d="M8 3v18M16 3v18" />
    <path d="M12 5v2M12 11v2M12 17v2" />
  </Glyph>
);

const reportIcon = (
  <Glyph>
    <path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4Z" />
    <path d="m13.5 6.5 4 4" />
  </Glyph>
);

const researchIcon = (
  <Glyph>
    <path d="M4 20V4M4 20h16" />
    <path d="M8 16v-4M12 16V8M16 16v-7" />
  </Glyph>
);

const moderationIcon = (
  <Glyph>
    <path d="M12 3 5 6v5c0 4.4 2.9 8.4 7 10 4.1-1.6 7-5.6 7-10V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Glyph>
);

const accountIcon = (
  <Glyph>
    <circle cx="12" cy="8" r="3.2" />
    <path d="M5 20c.7-3.4 3.5-5.4 7-5.4s6.3 2 7 5.4" />
  </Glyph>
);

interface Tab {
  to: string;
  label: string;
  icon: ReactNode;
}

/**
 * Thumb-reachable navigation for browser-based mobile use. The header menu
 * still carries sign-out and secondary links; this bar keeps the three
 * destinations people actually commute between one tap away.
 */
export function MobileTabBar() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const tabs: Tab[] = [
    { to: "/", label: "Map", icon: mapIcon },
    { to: "/roads/A", label: "Roads", icon: roadsIcon },
  ];

  if (user?.role === "reporter") {
    tabs.push({ to: "/report", label: "Report", icon: reportIcon });
  } else if (user?.role === "researcher") {
    tabs.push({ to: "/researcher", label: "Research", icon: researchIcon });
  } else if (user?.role === "admin") {
    tabs.push({ to: "/admin", label: "Moderate", icon: moderationIcon });
  } else {
    tabs.push({ to: "/auth", label: "Sign in", icon: accountIcon });
  }

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/";
    if (to === "/roads/A") return pathname.startsWith("/roads");
    return pathname.startsWith(to);
  };

  return (
    <nav
      aria-label="Primary mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 backdrop-blur-sm md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {tabs.map((tab) => {
          const active = isActive(tab.to);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 px-1 text-[10.5px] font-semibold transition-colors ${
                active ? "text-brand" : "text-ink-soft hover:text-ink"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
