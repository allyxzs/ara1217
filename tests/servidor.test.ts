import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";

let server: Server;
let baseUrl = "";

before(async () => {
  server = criarServidor();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
});
after(() => server.close());

test("GET /api/health exact contract", async () => {
  const r = await fetch(`${baseUrl}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara1217", porta: 12170 });
});

test("GET /api/demo returns the fictional fleet analysis", async () => {
  const r = await fetch(`${baseUrl}/api/demo`);
  const d = await r.json();
  assert.equal(d.totals.routeCount, 6);
  assert.equal(d.totals.otifPct, 90.99);
});

test("POST /api/analyze analyzes user routes vs targets", async () => {
  const r = await fetch(`${baseUrl}/api/analyze`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({
      routes: [{ name: "Test Route", planned: 100, delivered: 98, onTime: 96, cost: 800, km: 200 }],
      targets: { otifPct: 95, costPerKm: 4.5 },
    }),
  });
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.routes[0].otifPct, 96);
  assert.equal(d.routes[0].status, "on-track");
});

test("POST /api/analyze rejects invalid JSON and invalid routes", async () => {
  const bad = await fetch(`${baseUrl}/api/analyze`, { method: "POST", body: "{nope" });
  assert.equal(bad.status, 400);
  const bad2 = await fetch(`${baseUrl}/api/analyze`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ routes: [{ name: "Z", planned: 10, delivered: 5, onTime: 9, cost: 1, km: 1 }] }),
  });
  assert.equal(bad2.status, 400);
});

test("GET / serves the trilingual panel; unknown route 404s", async () => {
  const r = await fetch(`${baseUrl}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes("ARA 1217"));
  assert.ok(html.includes('data-lang="en"') && html.includes('data-lang="pt"') && html.includes('data-lang="es"'));
  const nf = await fetch(`${baseUrl}/nope`);
  assert.equal(nf.status, 404);
});
