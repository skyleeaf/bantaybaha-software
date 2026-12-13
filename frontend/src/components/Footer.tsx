export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-paper">
      <div className="wrap grid gap-8 py-10 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-5">
          <p className="font-display text-[17px] font-semibold">BantayBaha</p>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-ink-soft">
            A software-only research prototype for road-level flood nowcasting in
            Barangay Marulas, Valenzuela City, using historical storm replay. No
            physical sensors, no official advisories.
          </p>
        </div>
        <div className="md:col-span-4">
          <p className="eyebrow mb-2">Inputs</p>
          <ul className="space-y-1 text-[13px] text-ink-soft">
            <li>Open-Meteo Historical Weather API (ERA5)</li>
            <li>Conceptual drainage model, Road Sections A &amp; B</li>
            <li>Simulated sensor observations</li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow mb-2">Notice</p>
          <p className="text-[13px] leading-relaxed text-ink-soft">
            Historical Storm Replay Simulation Mode. Displayed depths and forecasts
            are simulated research outputs, not emergency guidance.
          </p>
        </div>
      </div>
      <div className="wrap border-t border-line">
        <div className="flex flex-wrap items-center justify-between gap-2 py-4 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
          <span>Barangay Marulas · Valenzuela City · Philippines</span>
          <span>Map © OpenStreetMap contributors</span>
        </div>
      </div>
    </footer>
  );
}
