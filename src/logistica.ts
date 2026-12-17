// logistica.ts — core of ARA 1217 Logistics Panel (Painel de Logística).
// Pure, testable, zero dependencies. It reasons only over route numbers
// you supply: planned / delivered / on-time deliveries, cost and km.
//
// Definitions (documented, no hidden magic):
//   deliveryRatePct = delivered / planned * 100
//   onTimeRatePct   = onTime / delivered * 100   (0 when delivered = 0)
//   otifPct         = onTime / planned * 100     (on-time, in-full proxy:
//                     a delivery counts only if it arrived on time)
//   costPerKm       = cost / km
//   costPerDelivery = cost / delivered           (null when delivered = 0)
//   otifProgressPct = otifPct / target otifPct * 100
//   costProgressPct = target costPerKm / costPerKm * 100 (>100 = under)
// Status vs targets:
//   on-track  OTIF at/above target AND cost/km at/below target
//   at-risk   OTIF at most 5 pp below target AND cost/km at most 10%
//             above target (but not on-track)
//   off-track anything worse

export class ErroLogistica extends Error {}

export type Status = "on-track" | "at-risk" | "off-track";

export interface RotaEntrada {
  name: string;
  planned: number;
  delivered: number;
  onTime: number;
  cost: number;
  km: number;
}

export interface Metas {
  otifPct: number;
  costPerKm: number;
}

export interface RotaAnalisada extends RotaEntrada {
  deliveryRatePct: number;
  onTimeRatePct: number;
  otifPct: number;
  costPerKm: number;
  costPerDelivery: number | null;
  otifGapPp: number; // target - otif (positive = below target)
  costGapPct: number; // (costPerKm/target - 1) * 100 (positive = over)
  otifProgressPct: number;
  costProgressPct: number;
  status: Status;
}

export interface Analise {
  referenceDate: string;
  targets: Metas;
  routes: RotaAnalisada[];
  totals: {
    routeCount: number;
    planned: number;
    delivered: number;
    onTime: number;
    cost: number;
    km: number;
    deliveryRatePct: number;
    onTimeRatePct: number;
    otifPct: number;
    costPerKm: number;
    costPerDelivery: number | null;
    otifGapPp: number;
    costGapPct: number;
    otifProgressPct: number;
    costProgressPct: number;
    status: Status;
    statusCounts: Record<Status, number>;
    bestOtifRoute: string;
    worstOtifRoute: string;
    cheapestRoute: string;
    recommendations: string[];
  };
}

export const METAS_PADRAO: Metas = { otifPct: 95, costPerKm: 4.5 };

const r2 = (v: number): number => Math.round(v * 100) / 100;

function numero(v: unknown, campo: string, rota: string): number {
  if (typeof v !== "number" || !Number.isFinite(v))
    throw new ErroLogistica(`route "${rota}": ${campo} must be a finite number`);
  return v;
}

export function validarMetas(raw: unknown): Metas {
  if (raw === undefined || raw === null) return { ...METAS_PADRAO };
  if (typeof raw !== "object" || Array.isArray(raw))
    throw new ErroLogistica("targets must be an object {otifPct, costPerKm}");
  const t = raw as Record<string, unknown>;
  const otifPct = t.otifPct === undefined ? METAS_PADRAO.otifPct : numero(t.otifPct, "otifPct", "targets");
  const costPerKm = t.costPerKm === undefined ? METAS_PADRAO.costPerKm : numero(t.costPerKm, "costPerKm", "targets");
  if (otifPct <= 0 || otifPct > 100) throw new ErroLogistica("targets.otifPct must be in (0, 100]");
  if (costPerKm <= 0) throw new ErroLogistica("targets.costPerKm must be > 0");
  return { otifPct, costPerKm };
}

export function validarRotas(raw: unknown): RotaEntrada[] {
  const lista: unknown = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object"
      ? (raw as Record<string, unknown>).routes
      : undefined;
  if (!Array.isArray(lista) || lista.length === 0)
    throw new ErroLogistica('input must be {"routes":[...], "targets":{...}} with at least one route');
  return lista.map((item, i) => {
    if (!item || typeof item !== "object" || Array.isArray(item))
      throw new ErroLogistica(`route #${i + 1}: must be an object`);
    const o = item as Record<string, unknown>;
    const name = typeof o.name === "string" && o.name.trim() ? o.name.trim() : "";
    if (!name) throw new ErroLogistica(`route #${i + 1}: name must be a non-empty string`);
    const planned = numero(o.planned, "planned", name);
    const delivered = numero(o.delivered, "delivered", name);
    const onTime = numero(o.onTime, "onTime", name);
    const cost = numero(o.cost, "cost", name);
    const km = numero(o.km, "km", name);
    if (planned <= 0) throw new ErroLogistica(`route "${name}": planned must be > 0`);
    if (delivered < 0 || onTime < 0 || cost < 0)
      throw new ErroLogistica(`route "${name}": delivered, onTime and cost must be >= 0`);
    if (km <= 0) throw new ErroLogistica(`route "${name}": km must be > 0`);
    if (onTime > delivered)
      throw new ErroLogistica(`route "${name}": onTime cannot exceed delivered`);
    return { name, planned, delivered, onTime, cost, km };
  });
}

export function statusDe(otifPct: number, costPerKm: number, metas: Metas): Status {
  const otifGap = metas.otifPct - otifPct;
  const costOverPct = (costPerKm / metas.costPerKm - 1) * 100;
  const eps = 1e-9; // exact boundaries (e.g. cost exactly +10%) count as inside
  if (otifGap <= eps && costOverPct <= eps) return "on-track";
  if (otifGap <= 5 + eps && costOverPct <= 10 + eps) return "at-risk";
  return "off-track";
}

function indicadores(planned: number, delivered: number, onTime: number, cost: number, km: number, metas: Metas) {
  const deliveryRatePct = (delivered / planned) * 100;
  const onTimeRatePct = delivered > 0 ? (onTime / delivered) * 100 : 0;
  const otifPct = (onTime / planned) * 100;
  const costPerKm = cost / km;
  return {
    deliveryRatePct: r2(deliveryRatePct),
    onTimeRatePct: r2(onTimeRatePct),
    otifPct: r2(otifPct),
    costPerKm: r2(costPerKm),
    costPerDelivery: delivered > 0 ? r2(cost / delivered) : null,
    otifGapPp: r2(metas.otifPct - otifPct),
    costGapPct: r2((costPerKm / metas.costPerKm - 1) * 100),
    otifProgressPct: r2((otifPct / metas.otifPct) * 100),
    costProgressPct: r2((metas.costPerKm / costPerKm) * 100),
    status: statusDe(otifPct, costPerKm, metas),
  };
}

export function analisar(raw: unknown, referenceDate = "2026-12-17"): Analise {
  const metas = validarMetas(
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>).targets
      : undefined,
  );
  const entradas = validarRotas(raw);
  const routes: RotaAnalisada[] = entradas.map((r) => ({
    ...r,
    ...indicadores(r.planned, r.delivered, r.onTime, r.cost, r.km, metas),
  }));

  const sum = (k: keyof RotaEntrada): number =>
    entradas.reduce((acc, r) => acc + (r[k] as number), 0);
  const planned = sum("planned"), delivered = sum("delivered"), onTime = sum("onTime");
  const cost = sum("cost"), km = sum("km");
  const statusCounts: Record<Status, number> = { "on-track": 0, "at-risk": 0, "off-track": 0 };
  for (const r of routes) statusCounts[r.status]++;

  const byOtif = [...routes].sort((a, b) => b.otifPct - a.otifPct || a.name.localeCompare(b.name));
  const byCost = [...routes].sort((a, b) => a.costPerKm - b.costPerKm || a.name.localeCompare(b.name));

  const recommendations: string[] = [];
  if (statusCounts["off-track"] > 0) recommendations.push("fix-off-track-routes-first");
  if (routes.some((r) => r.otifGapPp > 0)) recommendations.push("raise-otif-toward-target");
  if (routes.some((r) => r.costGapPct > 0)) recommendations.push("bring-cost-per-km-down");
  if (routes.some((r) => r.deliveryRatePct < 98)) recommendations.push("close-the-delivery-gap");
  if (recommendations.length === 0) recommendations.push("keep-the-fleet-on-track");

  return {
    referenceDate,
    targets: metas,
    routes,
    totals: {
      routeCount: routes.length,
      planned, delivered, onTime, cost: r2(cost), km: r2(km),
      ...indicadores(planned, delivered, onTime, cost, km, metas),
      statusCounts,
      bestOtifRoute: byOtif[0].name,
      worstOtifRoute: byOtif[byOtif.length - 1].name,
      cheapestRoute: byCost[0].name,
      recommendations,
    },
  };
}
