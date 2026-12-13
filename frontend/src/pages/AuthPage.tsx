import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ErrorNotice } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../lib/api";

export function AuthPage() {
  const { user, status, login, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") || "/";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === "ready" && user) {
    return <Navigate to={next} replace />;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") await login(username, password);
      else await register(username, password, displayName);
      navigate(next, { replace: true });
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_1fr] lg:py-16">
      <div className="enter min-w-0 max-w-lg">
        <p className="eyebrow mb-3">Account access</p>
        <h1 className="text-[30px] leading-[1.05] tracking-[-0.03em] sm:text-[34px]">
          Report what the road looks like.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
          Sign in to submit a moderated passability observation. Public registration
          creates a <strong>Reporter</strong> account; Researcher and Administrator
          roles are assigned by an administrator.
        </p>
        <div className="mt-6 space-y-3 text-[13px] text-ink-soft">
          <p>
            <span className="font-semibold text-ink">What is stored:</span> your
            username, a salted password hash, an optional display name, and the test
            observations you submit.
          </p>
          <p>
            <span className="font-semibold text-ink">What is public:</span> approved
            observations show your display name or a generated alias. Login usernames
            are never shown publicly.
          </p>
          <p className="text-muted">
            This is an academic simulation prototype. Do not submit real personal data
            beyond these account fields.
          </p>
        </div>
        <Link to="/" className="link-underline mt-6 inline-block text-[13px] text-ink-soft">
          Continue browsing the public map
        </Link>
      </div>

      <div className="enter enter-delay-1 min-w-0">
        <div className="card mx-auto max-w-md p-5 sm:p-6">
          <div className="mb-5 flex w-full rounded-[4px] border border-line bg-surface-2/50 p-0.5 sm:inline-flex sm:w-auto">
            {(["login", "register"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setMode(value);
                  setError(null);
                }}
                className={`min-h-[44px] flex-1 rounded-[3px] px-4 text-[13px] font-semibold sm:flex-none ${
                  mode === value ? "bg-ink text-paper" : "text-ink-soft"
                }`}
                aria-pressed={mode === value}
              >
                {value === "login" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4">
              <ErrorNotice message={error} />
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                className="field"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                minLength={mode === "register" ? 3 : 1}
                maxLength={64}
                pattern={mode === "register" ? "[A-Za-z0-9_.-]+" : undefined}
                required
              />
              {mode === "register" && (
                <p className="mt-1 text-[11px] text-muted">
                  Letters, numbers, dots, underscores or hyphens. Not shown publicly.
                </p>
              )}
            </div>

            {mode === "register" && (
              <div>
                <label className="label" htmlFor="display-name">
                  Public display name <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="display-name"
                  className="field"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  maxLength={120}
                  placeholder="Shown on approved reports"
                />
              </div>
            )}

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="field"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={mode === "register" ? 8 : 1}
                maxLength={72}
                required
              />
              {mode === "register" && (
                <p className="mt-1 text-[11px] text-muted">At least 8 characters.</p>
              )}
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={busy}>
              {busy
                ? "Working…"
                : mode === "login"
                  ? "Sign in"
                  : "Create reporter account"}
            </button>
          </form>

          <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
            By continuing you acknowledge the account and observation data described
            on this page. Sessions are revoked when you sign out.
          </p>
        </div>
      </div>
    </div>
  );
}
