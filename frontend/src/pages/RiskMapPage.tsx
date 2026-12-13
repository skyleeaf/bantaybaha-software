import { Link } from "react-router-dom";
import { formatClock, formatDate, formatDepth } from "../lib/format";
import type { CommunityReport, Reading, RoadSection, RunSummary } from "../lib/types";
import { CommunityFeed } from "../components/CommunityFeed";
import { DepthGauge } from "../components/DepthGauge";
import { MarulasMap } from "../components/MarulasMap";
import { PassabilityBadge } from "../components/PassabilityBadge";
import { Sparkline } from "../components/Sparkline";
import { EmptyState, ErrorNotice, Loading } from "../components/ui";
import { usePoll } from "../hooks/usePoll";
import { api } from "../lib/api";
import { SEVERITY_VAR, SEVERITY_VIVID } from "../lib/flood";

function RoadCard({
  section,
  readings,
}: {
  section: RoadSection;
  readings: Reading[] | undefined;
}) {
  return (
    <Link
      to={`/roads/${section.code}`}
      className="group relative block overflow-hidden rounded-[6px] border border-line bg-surface p-4 transition-transform hover:-translate-y-0.5 hover:border-line-strong"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ background: SEVERITY_VIVID[section.passability.color] }}
      />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] bg-ink font-mono text-[15px] font-semibold text-paper">
            {section.code}
          </span>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold leading-tight">{section.name}</p>
            <p className="mt-0.5 text-[11.5px] text-muted">{section.barangay}</p>
          </div>
        </div>
        <PassabilityBadge
          color={section.passability.color}
          label={section.passability.label}
          size="sm"
        />
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="flex items-baseline gap-1.5">
          <span
            className="num text-[34px] font-medium leading-none"
            style={{ color: SEVERITY_VAR[section.passability.color] }}
          >
            {formatDepth(section.current_depth_cm)}
          </span>
          <span className="font-mono text-[12px] text-muted">cm</span>
        </p>
        <Sparkline readings={readings ?? []} />
      </div>

      <div className="mt-3">
        <DepthGauge depth={section.current_depth_cm} />
      </div>

      <div className="mt-3 flex items-center justify-between text-[11.5px] text-muted">
        <span>Filtered estimate · 1-minute cadence</span>
        <span className="font-mono uppercase tracking-[0.06em] text-ink-soft group-hover:text-brand">
          Open section →
        </span>
      </div>
    </Link>
  );
}

const SHORT_STATUS: Record<string, string> = {
  passable: "Passable",
  caution: "Caution",
  impassable: "Impassable",
  unavailable: "Unavailable",
};

/**
 * On a phone the first question is "can I take this road?" — so the two
 * corridor answers sit above the map, where a thumb can reach them without
 * scrolling past a full-height map. Desktop keeps the richer sidebar cards.
 */
function CorridorQuickStatus({
  sections,
  run,
}: {
  sections: RoadSection[];
  run: RunSummary | null;
}) {
  return (
    <div className="lg:hidden">
      {run && (
        <div className="mb-3 min-w-0 rounded-[4px] border border-line bg-surface px-3 py-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                run.status === "running" ? "bg-signal-green" : "bg-signal-amber"
              }`}
              aria-hidden="true"
            />
            <span className="font-semibold text-ink-soft">{run.status}</span>
            <span className="ml-auto">{formatClock(run.current_scenario_time)}</span>
            <span>{formatDate(run.current_scenario_time)}</span>
          </div>
          <p className="mt-1 truncate text-[12px] font-medium text-ink">
            {run.scenario_name}
          </p>
          {run.warmup && (
            <p className="mt-1 text-[10.5px] text-muted">
              Warm-up · {run.warmup_remaining_minutes} min until forecasts
            </p>
          )}
        </div>
      )}
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="font-display text-[20px] font-semibold leading-tight">Roads right now</p>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          {sections.length} corridors
        </span>
      </div>
      <ul className="space-y-2">
        {sections.map((section) => (
          <li key={section.road_section_id}>
            <Link
              to={`/roads/${section.code}`}
              className="flex min-h-[64px] min-w-0 items-center gap-3 overflow-hidden rounded-[6px] border border-line bg-surface px-3 py-2.5 transition-transform active:translate-y-px"
            >
              <span
                aria-hidden="true"
                className="h-10 w-1.5 shrink-0 rounded-[1px]"
                style={{ background: SEVERITY_VIVID[section.passability.color] }}
              />
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] bg-ink font-mono text-[13px] font-semibold text-paper">
                {section.code}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold leading-tight">
                  {section.name}
                </span>
                <span className="mt-1 flex items-baseline gap-1.5">
                  <span
                    className="num text-[20px] font-medium leading-none"
                    style={{ color: SEVERITY_VAR[section.passability.color] }}
                  >
                    {formatDepth(section.current_depth_cm)}
                  </span>
                  <span className="font-mono text-[10px] text-muted">cm</span>
                </span>
              </span>
              <PassabilityBadge
                color={section.passability.color}
                label={
                  SHORT_STATUS[section.passability.status] ?? section.passability.label
                }
                size="sm"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RiskMapPage() {
  const sectionsPoll = usePoll(
    () => api.get<RoadSection[]>("/api/road-sections"),
    5000,
  );
  const runPoll = usePoll(
    () => api.get<{ run: RunSummary | null }>("/api/runs/active"),
    5000,
  );
  const reportsPoll = usePoll(
    () => api.get<CommunityReport[]>("/api/reports?status=approved"),
    15000,
  );

  const sections = sectionsPoll.data ?? [];
  const run = runPoll.data?.run ?? null;
  const sectionIds = sections.map((section) => section.road_section_id).join(",");

  const readingsPoll = usePoll(
    async () => {
      const results = await Promise.all(
        sections.map((section) =>
          api.get<{ readings: Reading[] }>(
            `/api/road-sections/${section.road_section_id}/readings?limit=40`,
          ),
        ),
      );
      return results.map((result) => result.readings);
    },
    8000,
    Boolean(sectionIds),
  );

  if (sectionsPoll.loading && !sectionsPoll.data) {
    return <Loading label="Loading Barangay Marulas corridors" />;
  }

  return (
    <>
      <section className="border-b border-line bg-surface/55">
        <div className="wrap grid gap-8 pb-6 pt-7 sm:pb-8 sm:pt-9 lg:grid-cols-12 lg:gap-x-6 lg:pb-10 lg:pt-12">
          <div className="enter min-w-0 lg:col-span-7">
            <p className="eyebrow mb-3">Barangay Marulas · Historical replay</p>
            <h1 className="max-w-2xl text-[31px] leading-[1.06] tracking-[-0.035em] sm:text-[44px]">
              Road flooding, <span className="text-brand">minute by minute.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft">
              Two low-lying corridors along the Tullahan River, replayed from
              archived ERA5 rainfall. Read the filtered water depth, the MMDA
              passability band, and 15 to 60 minute forecasts with uncertainty.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link to="/roads/A" className="btn btn-primary w-full sm:w-auto">
                Open Road Section A
              </Link>
              <Link to="/roads/B" className="btn btn-ghost w-full sm:w-auto">
                Open Road Section B
              </Link>
            </div>
          </div>

          <aside className="enter enter-delay-1 hidden min-w-0 self-start rounded-[6px] border border-line bg-surface p-4 lg:col-span-5 lg:block">
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow">Replay status</p>
              <span className="chip">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    run?.status === "running" ? "bg-signal-green" : "bg-signal-amber"
                  }`}
                  aria-hidden="true"
                />
                {run ? run.status : "no run"}
              </span>
            </div>
            {run ? (
              <>
                <p className="mt-3 font-display text-[17px] font-semibold leading-snug">
                  {run.scenario_name}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-3">
                  <div>
                    <p className="eyebrow mb-1">Scenario clock</p>
                    <p className="num text-[21px] leading-none">
                      {formatClock(run.current_scenario_time)}
                    </p>
                    <p className="mt-1 text-[11.5px] text-muted">
                      {formatDate(run.scenario_start_time)}
                    </p>
                  </div>
                  <div>
                    <p className="eyebrow mb-1">Minute</p>
                    <p className="num text-[21px] leading-none">{run.minutes_replayed}</p>
                    <p className="mt-1 text-[11.5px] text-muted">
                      {run.warmup
                        ? `warm-up · ${run.warmup_remaining_minutes} to go`
                        : "forecasts active"}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <EmptyState title="No replay is running">
                A researcher starts a saved storm replay from the research console.
                Nothing is fabricated while the replay is idle.
              </EmptyState>
            )}
          </aside>
        </div>
      </section>

      <section className="wrap grid gap-6 pb-8 pt-5 sm:pt-8 lg:grid-cols-12 lg:gap-x-6">
        <div className="enter enter-delay-1 min-w-0 lg:col-span-7">
          {sectionsPoll.error && (
            <div className="mb-3">
              <ErrorNotice message={sectionsPoll.error} />
            </div>
          )}
          <CorridorQuickStatus sections={sections} run={run} />
          <div className="mb-3 mt-6 flex flex-wrap items-end justify-between gap-2 lg:mt-0">
            <h2 className="text-[24px] leading-tight">Risk map</h2>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
              Simulated corridor overlays · OpenStreetMap base
            </p>
          </div>
          <MarulasMap sections={sections} heightClassName="h-[420px] sm:h-[460px] lg:h-[560px]" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-muted">
            <span>
              Select a corridor on the map or in the list to open its depth history
              and forecast fan.
            </span>
            <span className="font-mono">Barangay Marulas, Valenzuela City</span>
          </div>
        </div>

        <aside className="enter enter-delay-2 min-w-0 space-y-4 lg:col-span-5">
          <div className="hidden space-y-4 lg:block">
            <div className="flex items-baseline justify-between">
              <h3 className="text-[20px] leading-tight">Corridors</h3>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
                {sections.length} sections
              </span>
            </div>

            {sections.map((section, index) => (
              <RoadCard
                key={section.road_section_id}
                section={section}
                readings={readingsPoll.data?.[index]}
              />
            ))}
          </div>

          <div className="card p-4">
            <CommunityFeed reports={reportsPoll.data ?? []} />
          </div>
        </aside>
      </section>
    </>
  );
}
