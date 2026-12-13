import { useState } from "react";
import { Link } from "react-router-dom";
import { PassabilityBadge } from "../components/PassabilityBadge";
import { EmptyState, ErrorNotice, Loading, SectionHeading } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { usePoll } from "../hooks/usePoll";
import { api, errorMessage } from "../lib/api";
import { formatClock, formatDate, vehicleLabel } from "../lib/format";
import type {
  CommunityReport,
  RoadSection,
  RunSummary,
} from "../lib/types";

const VEHICLES = ["motorcycle", "sedan", "suv_van", "truck", "other"];
const STATUS_OPTIONS = [
  { value: "passable", label: "Passable", detail: "All vehicle types can pass", color: "var(--color-signal-green)" },
  { value: "caution", label: "Caution", detail: "Light vehicles should avoid", color: "var(--color-signal-amber)" },
  { value: "impassable", label: "Impassable", detail: "Light vehicles cannot pass", color: "var(--color-signal-red)" },
] as const;

const STATUS_BADGE = {
  pending: { color: "amber", label: "Pending review" },
  approved: { color: "green", label: "Approved" },
  rejected: { color: "red", label: "Rejected" },
  withdrawn: { color: "gray", label: "Withdrawn" },
} as const;

export function ReportPage() {
  const { user } = useAuth();
  const sectionsPoll = usePoll(() => api.get<RoadSection[]>("/api/road-sections"), 8000);
  const runPoll = usePoll(
    () => api.get<{ run: RunSummary | null }>("/api/runs/active"),
    8000,
  );
  const minePoll = usePoll(
    () => api.get<CommunityReport[]>("/api/reports/mine"),
    10000,
  );

  const [sectionId, setSectionId] = useState<string>("");
  const [vehicle, setVehicle] = useState<string>("sedan");
  const [status, setStatus] = useState<string>("caution");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const sections = sectionsPoll.data ?? [];
  const run = runPoll.data?.run ?? null;
  const reports = minePoll.data ?? [];
  const chosenSection = sections.find(
    (section) => String(section.road_section_id) === sectionId,
  );
  const canSubmit = Boolean(run) && Boolean(chosenSection) && !busy;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!chosenSection || !run) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await api.post<CommunityReport>("/api/reports", {
        road_section_id: chosenSection.road_section_id,
        vehicle_class: vehicle,
        passability_status: status,
      });
      setNotice("Submitted as Pending. It stays private until an administrator approves it.");
      minePoll.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  async function withdraw(reportId: number) {
    setError(null);
    setNotice(null);
    try {
      await api.patch<CommunityReport>(`/api/reports/${reportId}/withdraw`);
      setNotice("Report withdrawn. It is removed from public display.");
      minePoll.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  return (
    <div className="wrap py-8">
      <SectionHeading
        eyebrow="Reporter · test observations"
        title="Submit a passability observation"
        description="Pick a corridor, a vehicle class, and what you observed in the active replay. Submissions are test observations tied to the replay run, not depth measurements."
        aside={
          run ? (
            <span className="chip">
              Run #{run.run_id} · {formatClock(run.current_scenario_time)} PHT
            </span>
          ) : (
            <span className="chip">No active run</span>
          )
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <form onSubmit={submit} className="card min-w-0 p-5">
          {!run && (
            <div className="mb-4">
              <EmptyState title="No replay is active">
                Observations must be bound to a replay run. Ask a researcher to start
                a storm replay, then return here.
              </EmptyState>
            </div>
          )}
          {error && (
            <div className="mb-4">
              <ErrorNotice message={error} />
            </div>
          )}
          {notice && (
            <p className="mb-4 rounded-[4px] border border-signal-green/35 bg-signal-green/5 px-4 py-3 text-[13px] text-signal-green">
              {notice}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="section">
                Road section
              </label>
              <select
                id="section"
                className="field"
                value={sectionId}
                onChange={(event) => setSectionId(event.target.value)}
                required
              >
                <option value="">Select a corridor</option>
                {sections.map((section) => (
                  <option key={section.road_section_id} value={section.road_section_id}>
                    Road {section.code} — {section.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="vehicle">
                Your vehicle class
              </label>
              <select
                id="vehicle"
                className="field"
                value={vehicle}
                onChange={(event) => setVehicle(event.target.value)}
              >
                {VEHICLES.map((value) => (
                  <option key={value} value={value}>
                    {vehicleLabel(value)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset className="mt-5">
            <legend className="label">Observed passability</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {STATUS_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={`min-h-[44px] cursor-pointer rounded-[4px] border px-3 py-3 transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-brand ${
                    status === option.value
                      ? "border-ink bg-surface-2/60"
                      : "border-line hover:border-line-strong"
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    value={option.value}
                    checked={status === option.value}
                    onChange={(event) => setStatus(event.target.value)}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-[1px]"
                      style={{ background: option.color }}
                      aria-hidden="true"
                    />
                    <span className="text-[13.5px] font-semibold">{option.label}</span>
                  </span>
                  <span className="mt-1 block text-[11.5px] leading-snug text-muted">
                    {option.detail}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <dl className="mt-5 grid gap-2 rounded-[4px] border border-line bg-surface-2/40 px-3 py-2.5 text-[12px] sm:grid-cols-2">
            <div>
              <dt className="text-muted">Observation time</dt>
              <dd className="num">
                {run
                  ? `${formatDate(run.current_scenario_time)} · ${formatClock(run.current_scenario_time)} PHT`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Recorded against</dt>
              <dd className="num">{run ? `Run #${run.run_id}` : "—"}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="btn btn-primary w-full sm:w-auto"
              disabled={!canSubmit}
            >
              Submit observation
            </button>
            <p className="text-[11.5px] text-muted">
              Starts as Pending. Only approved observations appear on the public map.
            </p>
          </div>
        </form>

        <section className="min-w-0">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-[19px] font-semibold">My reports</h2>
            <span className="chip">{reports.length}</span>
          </div>
          {minePoll.loading && !minePoll.data ? (
            <Loading label="Loading your reports" />
          ) : reports.length === 0 ? (
            <EmptyState title="No reports yet">
              Your submissions and their moderation states will appear here.
            </EmptyState>
          ) : (
            <ul className="space-y-2.5">
              {reports.map((report) => {
                const badge = STATUS_BADGE[report.moderation_status];
                return (
                  <li key={report.report_id} className="card p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="chip">Road {report.road_section_code}</span>
                      <span className="text-[13px] font-medium">
                        {vehicleLabel(report.vehicle_class)}
                      </span>
                      <PassabilityBadge
                        color={badge.color}
                        label={badge.label}
                        size="sm"
                      />
                      <span className="ml-auto font-mono text-[10.5px] text-muted">
                        {formatDate(report.observed_at)} · {formatClock(report.observed_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12px] text-muted">
                      Observed as{" "}
                      <span className="text-ink-soft">
                        {report.passability_status}
                      </span>{" "}
                      · Report #{report.report_id}
                      {report.moderation_reason && ` · Reason: ${report.moderation_reason}`}
                    </p>
                    {(report.moderation_status === "pending" ||
                      report.moderation_status === "approved") && (
                      <button
                        type="button"
                        className="btn btn-ghost mt-2.5 !min-h-[44px] !px-3 !text-[12px]"
                        onClick={() => withdraw(report.report_id)}
                      >
                        Withdraw report
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
            Signed in as {user?.display_name || user?.username}. Login usernames are
            never shown on public views; approved reports use your display name or a
            generated alias.
          </p>
          {!user && (
            <Link to="/auth" className="btn btn-primary mt-3">
              Sign in to report
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
