import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RiskMapPage } from "./RiskMapPage";

vi.mock("../components/MarulasMap", () => ({
  MarulasMap: () => <div>Map placeholder</div>,
}));

const sections = [
  {
    road_section_id: 1,
    code: "A",
    name: "MacArthur Highway — Tullahan Approach",
    barangay: "Barangay Marulas",
    runoff_coeff: 2.8,
    drainage_rate: 0.013,
    geometry_json: "{}",
    current_depth_cm: 98.1,
    passability: {
      color: "red",
      status: "impassable",
      label: "Not passable to light vehicles",
    },
    active_run_id: 7,
  },
  {
    road_section_id: 2,
    code: "B",
    name: "Tullahan Riverside — Marulas Interior",
    barangay: "Barangay Marulas",
    runoff_coeff: 3.4,
    drainage_rate: 0.012,
    geometry_json: "{}",
    current_depth_cm: null,
    passability: { color: "gray", status: "unavailable", label: "Unavailable" },
    active_run_id: 7,
  },
];

const run = {
  run_id: 7,
  scenario_id: 4,
  scenario_name: "Typhoon Ulysses (Nov 2020)",
  storm_source: "Open-Meteo ERA5",
  status: "paused",
  current_scenario_time: "2020-11-11T21:59:00Z",
  started_at: "2026-12-03T16:00:00Z",
  scenario_start_time: "2020-11-07T16:00:00Z",
  scenario_end_time: "2020-11-14T16:00:00Z",
  minutes_replayed: 6120,
  warmup: false,
  warmup_remaining_minutes: 0,
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      let body: unknown = [];
      if (url.endsWith("/api/road-sections")) body = sections;
      else if (url.includes("/api/runs/active")) body = { run };
      else if (url.includes("/api/reports")) body = [];
      else if (url.includes("/readings")) body = { readings: [] };
      return { ok: true, status: 200, json: async () => body };
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("RiskMapPage", () => {
  it("renders both corridors with real depths, semantic bands and the scenario clock", async () => {
    render(
      <MemoryRouter>
        <RiskMapPage />
      </MemoryRouter>,
    );

    // The corridor name is rendered twice by design: once in the mobile
    // quick-status strip and once in the desktop sidebar. CSS shows one.
    await waitFor(() =>
      expect(
        screen.getAllByText("MacArthur Highway — Tullahan Approach").length,
      ).toBeGreaterThan(0),
    );
    expect(
      screen.getAllByText("Tullahan Riverside — Marulas Interior").length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("98.1").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Not passable to light vehicles").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Unavailable").length).toBeGreaterThan(0);
    // The compact mobile status strip and the desktop replay card both render
    // the active scenario and its clock; CSS shows one per breakpoint.
    expect(
      screen.getAllByText("Typhoon Ulysses (Nov 2020)").length,
    ).toBeGreaterThan(0);
    // 21:59 UTC is 05:59 in Asia/Manila.
    expect(screen.getAllByText("05:59").length).toBeGreaterThan(0);
    expect(screen.getByText("Map placeholder")).toBeInTheDocument();
  });
});
