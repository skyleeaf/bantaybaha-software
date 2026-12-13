import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileTabBar } from "./MobileTabBar";
import { SimulationBanner } from "./SimulationBanner";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="layout-root flex min-h-dvh flex-col">
      <SimulationBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileTabBar />
    </div>
  );
}
