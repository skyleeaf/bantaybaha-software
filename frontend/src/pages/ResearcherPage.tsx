import { useState } from "react";
import { EmptyState, ErrorNotice, Loading, SectionHeading } from "../components/ui";
import { usePoll } from "../hooks/usePoll";
import { api, errorMessage } from "../lib/api";
import { formatClock, formatDate } from "../lib/format";
import type {
  BenchmarksResponse,
  RoadSection,
  RunSummary,
  Scenario,
} from "../lib/types";

function humanizeSlug(slug: string): string {
  return slug
    .split("_")
    .map((part) => (/^\d{4}$/.test(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(" ");
}

function MetricCell({ value, unit = "" }: { value: number | null | undefined; unit?: string }) {
  if (value === null || value === undefined) return <span className="text-muted">—</span>;
  return (
    <span className="num">
      {value.toFixed(2)}
      {unit && <span className="ml-0.5 text-[10px] text-muted">{unit}</span>}
    </span>
  );
}

export function ResearcherPage() {
  const scenariosPoll = usePoll(() => api.get<Scenario[]>("/api/scenarios"), 30000);
  const runPoll = usePoll(
    () => api.get<{ run: RunSummary | null }>("/api/runs/active"),
    3000,
  );
  const benchmarksPoll = usePoll(
    () => api.get<BenchmarksResponse>("/api/benchmarks"),
    30000,
  );
  const sectionsPoll = usePoll(() => api.get<RoadSection[]>("/api/road-sections"), 15000);

  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sectionTab, setSectionTab] = useState<"section_A" | "section_B">("section_A");

  const scenarios = scenariosPoll.data ?? [];
  const run = runPoll.data?.run ?? null;
  const benchmarks = benchmarksPoll.data;
  const activeScenarioId = selected ?? scenarios[0]?.scenario_id ?? null;
  const warmProgress = run ? Math.min(100, (run.minutes_replayed / 120) * 100) : 0;

  async function startReplay() {
    if (!activeScenarioId) return;
    setBusy("start");
    setError(null);
    try {
      await api.post<RunSummary>("/api/runs", { scenario_id: activeScenarioId });
      runPoll.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }

  async function control(action: "play" | "pause" | "reset" | "step", minutes = 1) {
    if (!run) return;
    setBusy(action);
    setError(null);
    try {
      await api.post<RunSummary>(`/api/runs/${run.run_id}/control`, {
        action,
        minutes,
      });
      runPoll.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }

  const benchmarkRows = benchmarks?.available
    ? benchmarks.horizons[sectionTab] ?? {}
    : {};

  return (
    <div className="wrap py-8">
      <SectionHeading
        eyebrow="Researcher workspace"
        title="Storm replay & model comparison"
        description="Replay a saved ERA5 storm, control the shared clock, and inspect held-out benchmark metrics. One replay controller is active per installation."
        aside={
          <span className="chip">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                run?.status === "running" ? "bg-signal-green" : "bg-signal-amber"
              }`}
              aria-hidden="true"
            />
            {run?.status ?? "no run"}
          </span>
        }
      />

      {error && (
        <div className="mb-5">
          <ErrorNotice message={error} />
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <section className="min-w-0">
          <h2 className="mb-3 font-display text-[19px] font-semibold">Archived storm scenarios</h2>
          {scenariosPoll.loading && !scenariosPoll.data ? (
            <Loading label="Loading scenarios" />
          ) : (
            <ul className="space-y-2.5">
              {scenarios.map((scenario) => {
                const isActive = scenario.scenario_id === activeScenarioId;
                return (
                  <li key={scenario.scenario_id}>
                    <button
                      type="button"
                      onClick={() => setSelected(scenario.scenario_id)}
                      className={`w-full rounded-[5px] border px-4 py-3 text-left transition-colors ${
                        isActive
                          ? "border-brand bg-brand-tint/45"
                          : "border-line bg-surface hover:border-line-strong"
                      }`}
                      aria-pressed={isActive}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-display text-[15.5px] font-semibold">
                          {scenario.name}
                        </span>
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">
                          {formatDate(scenario.start_time)} → {formatDate(scenario.end_time)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-ink-soft">
                        <span>{scenario.total_mm?.toFixed(1) ?? "—"} mm total</span>
                        <span>{scenario.peak_hourly_mm?.toFixed(1) ?? "—"} mm peak/h</span>
                        <span>{Math.round(scenario.duration_minutes / 60)} h archive</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={startReplay}
              disabled={!activeScenarioId || busy !== null || run?.status === "running"}
            >
              {busy === "start" ? "Starting…" : "Start new replay run"}
            </button>
            <p className="text-[11.5px] text-muted">
              Creates a fresh run. Restarting never overwrites an earlier run.
            </p>
          </div>
        </section>

        <section className="card min-w-0 p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-[19px] font-semibold">Replay control</h2>
            <span className="chip">{run ? `Run #${run.run_id}` : "idle"}</span>
          </div>

          {!run ? (
            <div className="mt-4">
              <EmptyState title="No run yet">
                Select an archived storm and start a replay. Scenario time advances
                only while playing or stepping.
              </EmptyState>
            </div>
          ) : (
            <>
              <p className="mt-3 font-display text-[17px] font-semibold">{run.scenario_name}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="eyebrow mb-1">Scenario clock</p>
                  <p className="num text-[28px] leading-none">
                    {formatClock(run.current_scenario_time)}
                  </p>
                  <p className="mt-1 text-[11.5px] text-muted">
                    {formatDate(run.current_scenario_time)} PHT
                  </p>
                </div>
                <div>
                  <p className="eyebrow mb-1">Minutes replayed</p>
                  <p className="num text-[28px] leading-none">{run.minutes_replayed}</p>
                  <p className="mt-1 text-[11.5px] text-muted">
                    {run.warmup ? "warm-up period" : "forecasts issued every 5 min"}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1 flex justify-between font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted">
                  <span>Two-hour warm-up</span>
                  <span>{Math.min(120, run.minutes_replayed)} / 120 min</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-[1px] bg-surface-2">
                  <div
                    className="h-full bg-brand transition-[width] duration-500"
                    style={{ width: `${warmProgress}%` }}
                  />
                </div>
                {run.warmup && (
                  <p className="mt-1.5 text-[11.5px] text-muted">
                    Forecasts are explicitly Unavailable until 120 one-minute steps
                    accumulate.
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => control("play")}
                  disabled={busy !== null || run.status === "running"}
                >
                  Play
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => control("pause")}
                  disabled={busy !== null || run.status !== "running"}
                >
                  Pause
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => control("step", 10)}
                  disabled={busy !== null || run.status === "running"}
                >
                  Step 10 min
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => control("reset")}
                  disabled={busy !== null}
                >
                  Reset
                </button>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                Reset marks this run completed and creates a new run for the same
                storm. Prior readings stay intact for audit.
              </p>
            </>
          )}
        </section>
      </div>

      <section className="mt-12">
        <SectionHeading
          eyebrow="Held-out evaluation"
          title="Quantile-GRU vs. baselines"
          description="Scores are computed offline on whole held-out storms — Typhoon Kristine 2024 and Typhoon Ulysses 2020 — against simulated reference depth. They are loaded from a verified artifact, never typed into the UI."
          aside={
            benchmarks?.available && benchmarks.generated_at ? (
              <span className="chip">Generated {formatDate(benchmarks.generated_at)}</span>
            ) : null
          }
        />

        {benchmarksPoll.loading && !benchmarks ? (
          <Loading label="Loading benchmarks" />
        ) : !benchmarks?.available ? (
          <EmptyState
            title="No verified benchmark artifact"
            action={
              <code className="block max-w-full overflow-x-auto whitespace-nowrap rounded-[3px] bg-ink px-3 py-2 font-mono text-[12px] text-paper">
                backend/.venv/bin/python ml/scripts/train_quantile_gru.py
              </code>
            }
          >
            {benchmarks?.detail ??
              "Train and evaluate the offline model to populate this table. Until then, no MAE, RMSE, pinball loss or coverage numbers are displayed."}
          </EmptyState>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-[4px] border border-line bg-surface p-0.5">
                {(["section_A", "section_B"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSectionTab(key)}
                    className={`min-h-[44px] rounded-[3px] px-3 text-[12.5px] font-medium ${
                      sectionTab === key ? "bg-ink text-paper" : "text-ink-soft"
                    }`}
                    aria-pressed={sectionTab === key}
                  >
                    Road Section {key.endsWith("A") ? "A" : "B"}
                  </button>
                ))}
              </div>
              {benchmarks.test_events?.map((slug) => (
                <span key={slug} className="chip">
                  {humanizeSlug(slug)}
                </span>
              ))}
            </div>

            <div className="table-shell overflow-x-auto rounded-[5px] border border-line bg-surface">
              <table className="table-base table-stack">
                <caption className="sr-only">
                  Held-out benchmark metrics by horizon for Section {sectionTab.endsWith("A") ? "A" : "B"}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Lead</th>
                    <th scope="col">GRU MAE</th>
                    <th scope="col">GRU RMSE</th>
                    <th scope="col">GRU pinball</th>
                    <th scope="col">Coverage 80%</th>
                    <th scope="col">Persistence MAE</th>
                    <th scope="col">Linear MAE</th>
                  </tr>
                </thead>
                <tbody>
                  {["15", "30", "45", "60"].map((horizon) => {
                    const row = benchmarkRows[horizon];
                    const gru = row?.quantile_gru;
                    return (
                      <tr key={horizon}>
                        <th scope="row" className="num text-left font-medium">
                          +{horizon} min
                        </th>
                        <td data-label="GRU MAE">
                          <MetricCell value={gru?.mae_cm} unit="cm" />
                        </td>
                        <td data-label="GRU RMSE">
                          <MetricCell value={gru?.rmse_cm} unit="cm" />
                        </td>
                        <td data-label="GRU pinball">
                          <MetricCell value={gru?.pinball_cm} unit="cm" />
                        </td>
                        <td data-label="Coverage 80%">
                          <MetricCell
                            value={gru?.coverage_80 !== null && gru?.coverage_80 !== undefined ? gru.coverage_80 * 100 : null}
                            unit="%"
                          />
                        </td>
                        <td data-label="Persistence MAE">
                          <MetricCell value={row?.persistence?.mae_cm} unit="cm" />
                        </td>
                        <td data-label="Linear MAE">
                          <MetricCell value={row?.linear_trend?.mae_cm} unit="cm" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="card p-4">
                <p className="eyebrow mb-2">Protocol</p>
                <ul className="space-y-1.5 text-[12.5px] text-ink-soft">
                  <li>Whole-storm split; no window crosses a storm boundary.</li>
                  <li>Preprocessing fitted on training storms only.</li>
                  <li>Pinball loss for baselines uses the point forecast at τ = 0.50.</li>
                  <li>Coverage is reported for the GRU interval only; baselines have no intervals.</li>
                </ul>
              </div>
              <div className="card p-4">
                <p className="eyebrow mb-2">Split</p>
                <dl className="space-y-1.5 text-[12.5px]">
                  {Object.entries(benchmarks.split ?? {}).map(([name, events]) => (
                    <div key={name} className="flex flex-wrap gap-1.5">
                      <dt className="w-20 shrink-0 capitalize text-muted">{name}</dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {events.map((slug) => (
                          <span key={slug} className="chip">
                            {humanizeSlug(slug)}
                          </span>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </>
        )}
      </section>

      <p className="mt-8 border-t border-line pt-4 text-[11.5px] leading-relaxed text-muted">
        Raw readings, reference depths and experiment exports are restricted to
        Researcher access. Community reports never feed model training or forecasts.
        {sectionsPoll.data && ` ${sectionsPoll.data.length} corridors available for replay.`}
      </p>
    </div>
  );
}
