# Changelog

## 1.0.0 — 2026-12-17

- First release: ARA 1217 Logistics Panel (Painel de Logística), family
  12xx Trabalho, Negócios & Produção.
- Per route and in total: delivery rate, on-time rate, OTIF
  (onTime/planned), cost per km and per delivery, progress vs targets
  {otifPct, costPerKm} and on-track / at-risk / off-track status, with
  best/worst OTIF, cheapest route and recommendations.
- CLI: `demo`, `analyze <routes.json>`, `grafico`, `serve`,
  `--version`, with `--lang en|pt|es` on demo/analyze reports.
- Local API on 127.0.0.1:12170 (`/api/health`, `/api/demo`,
  `POST /api/analyze`) and a trilingual fleet panel page (EN default,
  PT, ES) with a saved language preference and paste-JSON analysis.
- Deterministic demo (6 fictional routes, 2026-12-17) and chart.
