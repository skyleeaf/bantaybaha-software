import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { roleLabel, useAuth } from "../context/AuthContext";

const navBase =
  "inline-flex items-center min-h-[44px] px-2 text-[13.5px] font-medium transition-colors";

function navClass({ isActive }: { isActive: boolean }) {
  return `${navBase} ${
    isActive
      ? "text-ink underline decoration-2 decoration-brand underline-offset-[10px]"
      : "text-ink-soft hover:text-ink"
  }`;
}

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links: { to: string; label: string }[] = [
    { to: "/", label: "Risk map" },
    { to: "/roads/A", label: "Roads" },
  ];
  if (user?.role === "reporter") links.push({ to: "/report", label: "My reports" });
  if (user?.role === "researcher") links.push({ to: "/researcher", label: "Research" });
  if (user?.role === "admin") links.push({ to: "/admin", label: "Moderation" });

  const close = () => setOpen(false);

  return (
    <header className="border-b border-line bg-paper/90 backdrop-blur-sm">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link to="/" className="group flex items-center gap-3" onClick={close}>
          <svg
            width="34"
            height="34"
            viewBox="0 0 34 34"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="34" height="34" rx="6" fill="var(--color-banner)" />
            <path
              d="M6 22c4.2 0 4.2-6.4 8.4-6.4S18.6 22 22.8 22 27.2 17.8 27.2 17.8"
              fill="none"
              stroke="var(--color-amber-bright)"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M6 14.6c4.2 0 4.2-6.4 8.4-6.4S18.6 14.6 22.8 14.6 27.2 10.4 27.2 10.4"
              fill="none"
              stroke="#dbe9e6"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity=".7"
            />
          </svg>
          <span className="flex flex-col">
            <span className="font-display text-[19px] font-semibold leading-none tracking-[-0.03em]">
              BantayBaha
            </span>
            <span className="mt-1 hidden font-mono text-[10px] uppercase tracking-[0.12em] text-muted min-[360px]:block">
              Barangay Marulas, Valenzuela
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navClass} end={link.to === "/"}>
              {link.label}
            </NavLink>
          ))}
          <span className="mx-2 h-5 w-px bg-line" aria-hidden="true" />
          {user ? (
            <div className="flex items-center gap-2">
              <span className="chip" title="Signed-in role">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                {user.display_name || user.username}
                <span className="text-muted">{roleLabel(user.role)}</span>
              </span>
              <button
                type="button"
                className="btn btn-ghost !min-h-[44px] !px-3 !text-[12.5px]"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-primary !min-h-[44px] !px-4 !text-[13px]">
              Sign in
            </Link>
          )}
        </nav>

        <button
          type="button"
          className="btn btn-ghost !min-h-[44px] !px-3 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-line bg-surface md:hidden">
          <nav className="wrap flex flex-col py-2" aria-label="Mobile">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center border-b border-line text-[15px] ${
                    isActive ? "font-semibold text-ink" : "text-ink-soft"
                  }`
                }
                onClick={close}
                end={link.to === "/"}
              >
                {link.label}
              </NavLink>
            ))}
            <div className="flex items-center justify-between py-3">
              {user ? (
                <>
                  <span className="text-[13px] text-ink-soft">
                    {user.display_name || user.username} · {roleLabel(user.role)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost !min-h-[44px]"
                    onClick={() => {
                      logout();
                      close();
                      navigate("/");
                    }}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link to="/auth" className="btn btn-primary w-full" onClick={close}>
                  Sign in
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
