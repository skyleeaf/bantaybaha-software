import { Link, useParams } from "react-router-dom";
import { CommunityFeed } from "../components/CommunityFeed";
import { DepthGauge } from "../components/DepthGauge";
import { DepthTrendChart } from "../components/DepthTrendChart";
import { ForecastFanChart } from "../components/ForecastFanChart";
import { PassabilityBadge } from "../components/PassabilityBadge";
import { EmptyState, ErrorNotice, Loading, SectionHeading } from "../components/ui";
import { usePoll } from "../hooks/usePoll";
import { api } from "../lib/api";
import { BANDS, SEVERITY_VAR } from "../lib/flood";
import { formatAge, formatClock, formatDate, formatDepth } from "../lib/format";
import type {
  CommunityReport,
  ForecastsResponse,
  ReadingsResponse,
  RoadSection,
  RunSummary,
} from "../lib/types";

export function RoadDetailPage() {
  const { code = "A" } = useParams();
  const sectionsPoll = usePoll(() => api.get<RoadSection[]>("/api/road-sections"), 5000);
  const section = sectionsPoll.data?.find((item) => item.code === code.toUpperCase());

  const readingsPoll = usePoll(
    () =>
      api.get<ReadingsResponse>(
        `/api/road-sections/${section?.road_section_id}/readings?limit=120`,
      ),
    5000,
    Boolean(section),
  );
  const forecastsPoll = usePoll(
    () =>
      api.get<ForecastsResponse>(
        `/api/road-sections/${section?.road_section_id}/forecasts`,
      ),
    5000,
    Boolean(section),
  );
  const runPoll = usePoll(
    () => api.get<{ run: RunSummary | null }>("/api/runs/active"),
    8000,
  );
  const reportsPoll = usePoll(
    () => api.get<CommunityReport[]>("/api/reports?status=approved"),
    15000,
  );

  if (sectionsPoll.loading && !sectionsPoll.data) return <Loading label="Loading road section" />;
  if (!section) {
    if (sectionsPoll.data) {
      return (
        <div className="wrap py-14">
          <EmptyState title="That road section does not exist">
            Choose Road Section A or B from the{" "}
            <Link to="/" className="link-underline">
              risk map
            </Link>
            .
          </EmptyState>
        </div>
      );
    }
    return <Loading label="Loading road section" />;
  }

  const readings = readingsPoll.data?.readings ?? [];
  const forecasts = forecastsPoll.data;
  const run = runPoll.data?.run ?? null;
  const reports = (reportsPoll.data ?? []).filter(
    (report) => report.road_section_id === section.road_section_id,
  );
  const latest = readingsPoll.data?.latest ?? null;
  const trendValue =
    readings.length >= 2
      ? (readings[readings.length - 1].filtered_depth_cm ?? 0) -
        (readings[Math.max(0, readings.length - 16)].filtered_depth_cm ?? 0)
      : null;

  return (
    <div className="wrap py-8">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-[12px] text-muted">
        <Link to="/" className="link-underline">
          Risk map
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink-soft">Road Section {section.code}</span>
      </div>

      <header className="mb-8 grid gap-6 border-b border-line pb-7 lg:grid-cols-[1.4fr_1fr]">
        <div className="enter min-w-0">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-[3px] bg-ink font-mono text-[19px] font-semibold text-paper">
              {section.code}
            </span>
            <div>
              <p className="eyebrow">Barangay Marulas corridor</p>
              <h1 className="text-[26px] leading-tight sm:text-[32px]">{section.name}</h1>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <p className="flex items-baseline gap-2">
              <span
                className="num text-[54px] font-medium leading-none"
                style={{ color: SEVERITY_VAR[section.passability.color] }}
              >
                {formatDepth(section.current_depth_cm)}
              </span>
              <span className="font-mono text-[15px] text-muted">cm</span>
            </p>
            <div>
              <PassabilityBadge
                color={section.passability.color}
                label={section.passability.label}
              />
              <p className="mt-1.5 text-[12px] text-muted">
                {latest
                  ? `Filtered estimate · ${formatAge(latest.scenario_time)}`
                  : "No reading in the active run"}
                {trendValue !== null && ` · ${trendValue >= 0 ? "+" : "−"}${formatDepth(Math.abs(trendValue))} cm / 15 min`}
              </p>
            </div>
          </div>
        </div>

        <dl className="enter enter-delay-1 grid min-w-0 grid-cols-2 gap-3 self-end">
          <div className="card p-3.5">
            <dt className="eyebrow mb-1">Scenario clock</dt>
            <dd className="num text-[22px] leading-none">
              {formatClock(run?.current_scenario_time)}
            </dd>
            <dd className="mt-1 text-[11px] text-muted">{formatDate(run?.current_scenario_time)}</dd>
          </div>
          <div className="card p-3.5">
            <dt className="eyebrow mb-1">Run</dt>
            <dd className="num text-[22px] leading-none">
              {run ? `#${run.run_id}` : "—"}
            </dd>
            <dd className="mt-1 text-[11px] text-muted">
              {run ? `${run.minutes_replayed} minutes replayed` : "no active replay"}
            </dd>
          </div>
          <div className="col-span-2 card p-3.5">
            <dt className="eyebrow mb-2">Depth on the 0–60 cm gauge</dt>
            <dd>
              <DepthGauge depth={section.current_depth_cm} />
            </dd>
          </div>
        </dl>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-8">
          <section className="enter enter-delay-1">
            <SectionHeading
              eyebrow="Nowcast · every 5 scenario minutes"
              title="15–60 minute forecast"
              description="Median depth with a 10th–90th percentile band, compared with two transparent baselines. Unavailable states are shown explicitly, never zero-filled."
              aside={
                forecasts?.issue_time ? (
                  <span className="chip">Issued {formatClock(forecasts.issue_time)} PHT</span>
                ) : null
              }
            />
            {forecastsPoll.error ? (
              <ErrorNotice message={forecastsPoll.error} />
            ) : forecasts ? (
              <>
                <ForecastFanChart forecasts={forecasts} />
                {forecasts.available && (
                  <div className="table-shell mt-6 overflow-x-auto">
                    <table className="table-base table-stack">
                      <caption className="sr-only">
                        Forecast values by horizon and model
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Lead</th>
                          <th scope="col">Quantile-GRU q10</th>
                          <th scope="col">q50</th>
                          <th scope="col">q90</th>
                          <th scope="col">Persistence</th>
                          <th scope="col">Linear trend</th>
                          <th scope="col">Median band</th>
                        </tr>
                      </thead>
                      <tbody>
                        {forecasts.horizons.map((horizon) => {
                          const gru = horizon.models.quantile_gru;
                          return (
                            <tr key={horizon.horizon_min}>
                              <th scope="row" className="num text-left font-medium">
                                +{horizon.horizon_min} min
                              </th>
                              <td className="num" data-label="GRU q10">
                                {gru ? formatDepth(gru.q10) : "—"}
                              </td>
                              <td className="num font-medium" data-label="GRU median">
                                {gru ? formatDepth(gru.q50) : "—"}
                              </td>
                              <td className="num" data-label="GRU q90">
                                {gru ? formatDepth(gru.q90) : "—"}
                              </td>
                              <td className="num text-ink-soft" data-label="Persistence">
                                {formatDepth(horizon.models.persistence?.q50)}
                              </td>
                              <td className="num text-ink-soft" data-label="Linear trend">
                                {formatDepth(horizon.models.linear_trend?.q50)}
                              </td>
                              <td data-label="Median band">
                                <PassabilityBadge
                                  color={horizon.median_passability.color}
                                  label={horizon.median_passability.label}
                                  size="sm"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              <Loading label="Loading forecast" />
            )}
          </section>

          <section className="enter enter-delay-2">
            <SectionHeading
              eyebrow="History · filtered observations"
              title="Depth over the last two hours"
              description="Trailing median followed by single exponential smoothing. Raw sensor noise is retained but not charted; the simulated reference depth stays a research-only evaluation target."
            />
            <div className="card p-4">
              <DepthTrendChart readings={readings} warmup={Boolean(readingsPoll.data?.warmup)} />
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-6">
          <section className="card p-4">
            <h2 className="font-display text-[17px] font-semibold">MMDA depth bands</h2>
            <ul className="mt-3 space-y-2">
              {BANDS.slice(0, 3).map((band) => (
                <li
                  key={band.color}
                  className={`flex items-start justify-between gap-3 rounded-[3px] px-2.5 py-2 ${
                    section.passability.color === band.color
                      ? "bg-brand-tint/60"
                      : "bg-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="mt-0.5 h-2.5 w-2.5 rounded-[1px]"
                      style={{
                        background:
                          band.color === "green"
                            ? "var(--color-signal-green)"
                            : band.color === "amber"
                              ? "var(--color-signal-amber)"
                              : "var(--color-signal-red)",
                      }}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-[13px] font-medium">{band.label}</span>
                      <span className="block text-[11.5px] text-muted">{band.detail}</span>
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-ink-soft">{band.range}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-4">
            <h2 className="font-display text-[17px] font-semibold">Data &amp; method</h2>
            <dl className="mt-3 space-y-2.5 text-[12.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Rainfall</dt>
                <dd className="text-right text-ink-soft">ERA5 hourly · Open-Meteo</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Allocation</dt>
                <dd className="text-right text-ink-soft">Uniform per minute (R/60)</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Drainage c · λ</dt>
                <dd className="num text-right text-ink-soft">
                  {section.runoff_coeff.toFixed(1)} · {section.drainage_rate.toFixed(3)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Filter</dt>
                <dd className="text-right text-ink-soft">Median 5 min + SES α 0.30</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Warm-up</dt>
                <dd className="text-right text-ink-soft">120 scenario minutes</dd>
              </div>
            </dl>
            <p className="mt-3 border-t border-line pt-3 text-[11.5px] leading-relaxed text-muted">
              Conceptual storage-and-drainage parameters are planning assumptions,
              not calibrated hydraulic measurements. Depths are simulated.
            </p>
          </section>

          <div className="card p-4">
            <CommunityFeed reports={reports} compact />
          </div>
        </aside>
      </div>
    </div>
  );
}
