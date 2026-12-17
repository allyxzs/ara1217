import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, statusDe, ErroLogistica } from "../src/logistica.ts";
import { executarDemo, relatorio } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("per-route indicators: delivery, on-time, OTIF, cost/km, progress", () => {
  const a = analisar({
    routes: [{ name: "R1", planned: 200, delivered: 190, onTime: 180, cost: 4000, km: 1000 }],
    targets: { otifPct: 95, costPerKm: 4.5 },
  });
  const r = a.routes[0];
  assert.equal(r.deliveryRatePct, 95);
  assert.equal(r.onTimeRatePct, 94.74);
  assert.equal(r.otifPct, 90);
  assert.equal(r.costPerKm, 4);
  assert.equal(r.costPerDelivery, 21.05);
  assert.equal(r.otifGapPp, 5);
  assert.equal(r.costGapPct, -11.11);
  assert.equal(r.otifProgressPct, 94.74);
  assert.equal(r.costProgressPct, 112.5);
  assert.equal(r.status, "at-risk"); // exactly 5 pp below OTIF target
});

test("status boundaries: on-track / at-risk / off-track", () => {
  const metas = { otifPct: 95, costPerKm: 4.5 };
  assert.equal(statusDe(95, 4.5, metas), "on-track");
  assert.equal(statusDe(99, 3, metas), "on-track");
  assert.equal(statusDe(90, 4.95, metas), "at-risk"); // -5 pp, +10% cost
  assert.equal(statusDe(89.9, 4.5, metas), "off-track");
  assert.equal(statusDe(99, 5.0, metas), "off-track"); // cost >10% over
});

test("totals are weighted sums, with status counts and extremes", () => {
  const a = executarDemo();
  assert.equal(a.totals.routeCount, 6);
  assert.equal(a.totals.planned, 555);
  assert.equal(a.totals.delivered, 537);
  assert.equal(a.totals.deliveryRatePct, 96.76);
  assert.equal(a.totals.otifPct, 90.99);
  assert.equal(a.totals.costPerKm, 4.73);
  assert.deepEqual(a.totals.statusCounts, { "on-track": 3, "at-risk": 1, "off-track": 2 });
  assert.equal(a.totals.worstOtifRoute, "Mountain Pass");
  assert.equal(a.totals.cheapestRoute, "North Loop");
  assert.equal(a.referenceDate, "2026-12-17");
});

test("targets optional with documented defaults; bare array accepted", () => {
  const a = analisar([{ name: "Solo", planned: 10, delivered: 10, onTime: 10, cost: 40, km: 10 }]);
  assert.deepEqual(a.targets, { otifPct: 95, costPerKm: 4.5 });
  assert.equal(a.routes[0].status, "on-track");
  assert.deepEqual(a.totals.recommendations, ["keep-the-fleet-on-track"]);
});

test("zero delivered: on-time rate 0, cost per delivery null", () => {
  const a = analisar({ routes: [{ name: "Stuck", planned: 10, delivered: 0, onTime: 0, cost: 100, km: 50 }] });
  assert.equal(a.routes[0].onTimeRatePct, 0);
  assert.equal(a.routes[0].costPerDelivery, null);
  assert.equal(a.routes[0].status, "off-track");
});

test("validation rejects bad input with ErroLogistica", () => {
  assert.throws(() => analisar({ routes: [] }), ErroLogistica);
  assert.throws(() => analisar({}), ErroLogistica);
  assert.throws(() => analisar({ routes: [{ name: "", planned: 1, delivered: 1, onTime: 1, cost: 1, km: 1 }] }), ErroLogistica);
  assert.throws(() => analisar({ routes: [{ name: "X", planned: 0, delivered: 0, onTime: 0, cost: 0, km: 1 }] }), ErroLogistica);
  assert.throws(() => analisar({ routes: [{ name: "X", planned: 10, delivered: 5, onTime: 6, cost: 1, km: 1 }] }), ErroLogistica);
  assert.throws(() => analisar({ routes: [{ name: "X", planned: 10, delivered: 5, onTime: 5, cost: 1, km: 0 }] }), ErroLogistica);
  assert.throws(() => analisar({ routes: [{ name: "X", planned: 10, delivered: 5, onTime: 5, cost: -1, km: 1 }] }), ErroLogistica);
  assert.throws(() => analisar({ routes: [{ name: "X", planned: 10, delivered: 5, onTime: 5, cost: 1, km: 1 }], targets: { otifPct: 101 } }), ErroLogistica);
  assert.throws(() => analisar({ routes: [{ name: "X", planned: 10, delivered: 5, onTime: 5, cost: 1, km: 1 }], targets: { costPerKm: 0 } }), ErroLogistica);
});

test("demo is deterministic and report speaks en/pt/es", () => {
  assert.deepEqual(executarDemo(), executarDemo());
  assert.ok(relatorio(executarDemo(), "en").includes("OTIF: 90.99%"));
  assert.ok(relatorio(executarDemo(), "pt").includes("Painel") || relatorio(executarDemo(), "pt").includes("rotas fictícias"));
  assert.ok(relatorio(executarDemo(), "es").includes("rutas ficticias"));
});

test("grafico is deterministic SVG with target line", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("target 95%"));
  assert.ok(svg.includes("Mountain Pass"));
});
