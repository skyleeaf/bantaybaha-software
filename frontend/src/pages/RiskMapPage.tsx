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
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] bg-ink font-mono text-[15px] font-semibold text-paper">
            {section.code}
          </span>
          <div>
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
        <div className="wrap grid gap-8 pb-8 pt-9 lg:grid-cols-[1.45fr_1fr] lg:pb-10 lg:pt-12">
          <div className="enter">
            <p className="eyebrow mb-3">Barangay Marulas · Historical replay</p>
            <h1 className="max-w-2xl text-[34px] leading-[1.06] tracking-[-0.035em] sm:text-[44px]">
              Road flooding, <span className="text-brand">minute by minute.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft">
              Two low-lying corridors along the Tullahan River, replayed from
              archived ERA5 rainfall. Read the filtered water depth, the MMDA
              passability band, and 15 to 60 minute forecasts with uncertainty.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/roads/A" className="btn btn-primary">
                Open Road Section A
              </Link>
              <Link to="/roads/B" className="btn btn-ghost">
                Open Road Section B
              </Link>
            </div>
          </div>

          <aside className="enter enter-delay-1 self-end rounded-[6px] border border-line bg-surface p-4">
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

      <section className="wrap grid gap-6 py-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="enter enter-delay-1">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-[24px] leading-tight">Risk map</h2>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
              Simulated corridor overlays · OpenStreetMap base
            </p>
          </div>
          <MarulasMap sections={sections} heightClassName="h-[460px] lg:h-[560px]" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-muted">
            <span>
              Select a corridor on the map or in the list to open its depth history
              and forecast fan.
            </span>
            <span className="font-mono">Barangay Marulas, Valenzuela City</span>
          </div>
        </div>

        <aside className="enter enter-delay-2 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[24px] leading-tight">Corridors</h2>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
              {sections.length} sections
            </span>
          </div>

          {sectionsPoll.error && <ErrorNotice message={sectionsPoll.error} />}

          {sections.map((section, index) => (
            <RoadCard
              key={section.road_section_id}
              section={section}
              readings={readingsPoll.data?.[index]}
            />
          ))}

          <div className="card p-4">
            <CommunityFeed reports={reportsPoll.data ?? []} />
          </div>
        </aside>
      </section>
    </>
  );
}
