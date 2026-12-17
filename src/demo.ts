// demo.ts — deterministic offline demo: 6 fictional routes, fixed date,
// fixed targets. No randomness, no network.
import { analisar } from "./logistica.ts";
import type { Analise, Metas, RotaEntrada } from "./logistica.ts";

export const DATA_REFERENCIA = "2026-12-17";
export const METAS_DEMO: Metas = { otifPct: 95, costPerKm: 4.5 };

export const ROTAS_DEMO: RotaEntrada[] = [
  { name: "North Loop", planned: 120, delivered: 119, onTime: 116, cost: 5040, km: 1260 },
  { name: "Harbor Run", planned: 90, delivered: 90, onTime: 87, cost: 3960, km: 880 },
  { name: "Airport Shuttle", planned: 60, delivered: 58, onTime: 55, cost: 2970, km: 600 },
  { name: "Old Town Drops", planned: 140, delivered: 131, onTime: 118, cost: 4620, km: 840 },
  { name: "Mountain Pass", planned: 45, delivered: 40, onTime: 33, cost: 3960, km: 720 },
  { name: "South Depot Link", planned: 100, delivered: 99, onTime: 96, cost: 4050, km: 900 },
];

export function executarDemo(): Analise {
  return analisar({ routes: ROTAS_DEMO, targets: METAS_DEMO }, DATA_REFERENCIA);
}

export type IdiomaCli = "en" | "pt" | "es";

const TEXTOS = {
  en: {
    demo: "demo (fictional routes)", routes: "Routes", planned: "Planned", delivered: "Delivered",
    delivery: "Delivery", otif: "OTIF", costKm: "Cost/km", targets: "Targets",
    onTrack: "on-track", atRisk: "at-risk", offTrack: "off-track",
    perRoute: "Routes (delivery / OTIF / cost per km / status):",
    best: "Best OTIF", worst: "Worst OTIF", cheapest: "Cheapest per km",
    recs: "Recommendations",
    note: "Note: a local indicator panel over numbers you supply — it does\nnot replace a TMS/ERP or professional operations decisions.",
    rec: {
      "fix-off-track-routes-first": "fix off-track routes first",
      "raise-otif-toward-target": "raise OTIF toward the target",
      "bring-cost-per-km-down": "bring cost per km down",
      "close-the-delivery-gap": "close the delivery gap",
      "keep-the-fleet-on-track": "keep the fleet on track",
    } as Record<string, string>,
  },
  pt: {
    demo: "demo (rotas fictícias)", routes: "Rotas", planned: "Planejadas", delivered: "Entregues",
    delivery: "Entrega", otif: "OTIF", costKm: "Custo/km", targets: "Metas",
    onTrack: "no rumo", atRisk: "em risco", offTrack: "fora do rumo",
    perRoute: "Rotas (entrega / OTIF / custo por km / status):",
    best: "Melhor OTIF", worst: "Pior OTIF", cheapest: "Menor custo por km",
    recs: "Recomendações",
    note: "Nota: painel local de indicadores sobre números que você fornece —\nnão substitui TMS/ERP nem decisão operacional profissional.",
    rec: {
      "fix-off-track-routes-first": "corrigir primeiro as rotas fora do rumo",
      "raise-otif-toward-target": "elevar o OTIF rumo à meta",
      "bring-cost-per-km-down": "reduzir o custo por km",
      "close-the-delivery-gap": "fechar a lacuna de entregas",
      "keep-the-fleet-on-track": "manter a frota no rumo",
    } as Record<string, string>,
  },
  es: {
    demo: "demo (rutas ficticias)", routes: "Rutas", planned: "Planificadas", delivered: "Entregadas",
    delivery: "Entrega", otif: "OTIF", costKm: "Costo/km", targets: "Metas",
    onTrack: "en rumbo", atRisk: "en riesgo", offTrack: "fuera de rumbo",
    perRoute: "Rutas (entrega / OTIF / costo por km / estado):",
    best: "Mejor OTIF", worst: "Peor OTIF", cheapest: "Menor costo por km",
    recs: "Recomendaciones",
    note: "Nota: panel local de indicadores sobre números que tú proporcionas —\nno reemplaza un TMS/ERP ni decisiones operativas profesionales.",
    rec: {
      "fix-off-track-routes-first": "corregir primero las rutas fuera de rumbo",
      "raise-otif-toward-target": "elevar el OTIF hacia la meta",
      "bring-cost-per-km-down": "reducir el costo por km",
      "close-the-delivery-gap": "cerrar la brecha de entregas",
      "keep-the-fleet-on-track": "mantener la flota en rumbo",
    } as Record<string, string>,
  },
} as const;

export function relatorio(a: Analise = executarDemo(), lang: IdiomaCli = "en", titulo?: string): string {
  const t = TEXTOS[lang];
  const s = a.totals;
  const status = (v: string) => (v === "on-track" ? t.onTrack : v === "at-risk" ? t.atRisk : t.offTrack);
  const lines = [
    `ARA 1217 Logistics Panel — ${titulo ?? t.demo} (${a.referenceDate})`,
    `${t.routes}: ${s.routeCount} · ${t.planned}: ${s.planned} · ${t.delivered}: ${s.delivered} · ${t.delivery}: ${s.deliveryRatePct}% · ${t.otif}: ${s.otifPct}% · ${t.costKm}: ${s.costPerKm}`,
    `${t.targets}: OTIF ${a.targets.otifPct}% · ${t.costKm} ${a.targets.costPerKm} · ${t.onTrack} ${s.statusCounts["on-track"]} · ${t.atRisk} ${s.statusCounts["at-risk"]} · ${t.offTrack} ${s.statusCounts["off-track"]}`,
    "",
    t.perRoute,
    ...a.routes.map((r) =>
      `  ${r.name.padEnd(18)} ${t.delivery} ${String(r.deliveryRatePct).padStart(6)}%  OTIF ${String(r.otifPct).padStart(6)}%  ${t.costKm} ${String(r.costPerKm).padStart(5)}  ${status(r.status)}`),
    "",
    `${t.best}: ${s.bestOtifRoute} · ${t.worst}: ${s.worstOtifRoute} · ${t.cheapest}: ${s.cheapestRoute}`,
    `${t.recs}: ${s.recommendations.map((r) => t.rec[r] ?? r).join("; ")}`,
    t.note,
  ];
  return lines.join("\n") + "\n";
}
