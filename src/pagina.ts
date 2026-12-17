// pagina.ts — trilingual fleet panel page (EN default, PT, ES).
// Every UI string comes from DICIONARIOS; all three languages share the
// exact same key set (enforced by tests/i18n.test.ts). Preference is
// saved in localStorage; English is the default with no saved choice.

export const DICIONARIOS = {
  en: {
    title: "Logistics Panel",
    subtitle: "Fleet numbers and targets at a glance: delivery rate, OTIF and cost per km, per route and in total.",
    pill: "Fleet panel · local only",
    kpiOtif: "Fleet OTIF", kpiDelivery: "Delivery rate", kpiCostKm: "Cost per km",
    kpiRoutes: "Routes on the board",
    targets: "Targets", targetOtif: "OTIF target", targetCost: "Cost/km target",
    progress: "Progress vs target",
    routes: "Route manifest",
    planned: "Planned", delivered: "Delivered", onTime: "On time",
    delivery: "Delivery", otif: "OTIF", costKm: "Cost/km", costDelivery: "Cost/delivery",
    km: "km", cost: "Cost",
    status_on_track: "On track", status_at_risk: "At risk", status_off_track: "Off track",
    best: "Best OTIF", worst: "Worst OTIF", cheapest: "Cheapest per km",
    recommendations: "Recommended next steps",
    rec_fix: "Fix off-track routes first.",
    rec_otif: "Raise OTIF toward the target.",
    rec_cost: "Bring cost per km down.",
    rec_delivery: "Close the delivery gap.",
    rec_keep: "Keep the fleet on track.",
    loadDemo: "Reload demo routes",
    analyzeTitle: "Analyze your own routes",
    analyzeHint: "Paste JSON with routes and targets; nothing leaves this machine.",
    analyze: "Analyze routes", result: "Result",
    error: "Could not analyze. Check the JSON and try again.",
    loading: "Loading demo routes…",
    limits: "Honest limits: this is a local indicator panel over numbers you supply. It does not replace a TMS/ERP or professional operations decisions, and the demo routes are fictional.",
    footer: "ARA 1217 · runs only on 127.0.0.1 · no account, no telemetry, no external network.",
  },
  pt: {
    title: "Painel de Logística",
    subtitle: "Números e metas da frota num olhar: taxa de entrega, OTIF e custo por km, por rota e no total.",
    pill: "Painel de frota · só local",
    kpiOtif: "OTIF da frota", kpiDelivery: "Taxa de entrega", kpiCostKm: "Custo por km",
    kpiRoutes: "Rotas no painel",
    targets: "Metas", targetOtif: "Meta de OTIF", targetCost: "Meta de custo/km",
    progress: "Progresso vs metas",
    routes: "Manifesto de rotas",
    planned: "Planejadas", delivered: "Entregues", onTime: "No prazo",
    delivery: "Entrega", otif: "OTIF", costKm: "Custo/km", costDelivery: "Custo/entrega",
    km: "km", cost: "Custo",
    status_on_track: "No rumo", status_at_risk: "Em risco", status_off_track: "Fora do rumo",
    best: "Melhor OTIF", worst: "Pior OTIF", cheapest: "Menor custo por km",
    recommendations: "Próximos passos recomendados",
    rec_fix: "Corrija primeiro as rotas fora do rumo.",
    rec_otif: "Eleve o OTIF rumo à meta.",
    rec_cost: "Reduza o custo por km.",
    rec_delivery: "Feche a lacuna de entregas.",
    rec_keep: "Mantenha a frota no rumo.",
    loadDemo: "Recarregar rotas da demo",
    analyzeTitle: "Analise suas próprias rotas",
    analyzeHint: "Cole JSON com rotas e metas; nada sai desta máquina.",
    analyze: "Analisar rotas", result: "Resultado",
    error: "Não foi possível analisar. Confira o JSON e tente de novo.",
    loading: "Carregando rotas da demo…",
    limits: "Limites honestos: é um painel local de indicadores sobre números que você fornece. Não substitui TMS/ERP nem decisão operacional profissional, e as rotas da demo são fictícias.",
    footer: "ARA 1217 · roda só em 127.0.0.1 · sem conta, sem telemetria, sem rede externa.",
  },
  es: {
    title: "Panel de Logística",
    subtitle: "Números y metas de la flota de un vistazo: tasa de entrega, OTIF y costo por km, por ruta y en total.",
    pill: "Panel de flota · solo local",
    kpiOtif: "OTIF de la flota", kpiDelivery: "Tasa de entrega", kpiCostKm: "Costo por km",
    kpiRoutes: "Rutas en el panel",
    targets: "Metas", targetOtif: "Meta de OTIF", targetCost: "Meta de costo/km",
    progress: "Progreso vs metas",
    routes: "Manifiesto de rutas",
    planned: "Planificadas", delivered: "Entregadas", onTime: "A tiempo",
    delivery: "Entrega", otif: "OTIF", costKm: "Costo/km", costDelivery: "Costo/entrega",
    km: "km", cost: "Costo",
    status_on_track: "En rumbo", status_at_risk: "En riesgo", status_off_track: "Fuera de rumbo",
    best: "Mejor OTIF", worst: "Peor OTIF", cheapest: "Menor costo por km",
    recommendations: "Próximos pasos recomendados",
    rec_fix: "Corrige primero las rutas fuera de rumbo.",
    rec_otif: "Eleva el OTIF hacia la meta.",
    rec_cost: "Reduce el costo por km.",
    rec_delivery: "Cierra la brecha de entregas.",
    rec_keep: "Mantén la flota en rumbo.",
    loadDemo: "Recargar rutas de la demo",
    analyzeTitle: "Analiza tus propias rutas",
    analyzeHint: "Pega JSON con rutas y metas; nada sale de esta máquina.",
    analyze: "Analizar rutas", result: "Resultado",
    error: "No se pudo analizar. Revisa el JSON e inténtalo de nuevo.",
    loading: "Cargando rutas de la demo…",
    limits: "Límites honestos: es un panel local de indicadores sobre números que tú proporcionas. No reemplaza un TMS/ERP ni decisiones operativas profesionales, y las rutas de la demo son ficticias.",
    footer: "ARA 1217 · funciona solo en 127.0.0.1 · sin cuenta, sin telemetría, sin red externa.",
  },
} as const;

export type Idioma = keyof typeof DICIONARIOS;

export function paginaHtml(): string {
  const i18nJson = JSON.stringify(DICIONARIOS).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 1217 · Logistics Panel</title>
<style>
:root{--bg:#04141b;--panel:rgba(10,38,48,.72);--panel2:rgba(14,52,64,.6);--line:#155e6b;--cyan:#67e8f9;--cyan2:#22d3ee;--text:#ecfeff;--muted:#93c5cf;--yellow:#facc15;--rose:#fb7185}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(900px 500px at 85% -10%,#0c3a46 0,transparent 60%),radial-gradient(700px 420px at -10% 30%,#072a36 0,transparent 55%),var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:22px 18px 40px}
header{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;justify-content:space-between}
.brand{display:flex;gap:16px;align-items:center;min-width:min(100%,340px);flex:1}
.truck{flex:0 0 76px;height:56px;position:relative}
.truck:before{content:"";position:absolute;left:2px;top:8px;width:44px;height:30px;border:2px solid var(--cyan);border-radius:8px;background:linear-gradient(180deg,rgba(103,232,249,.35),rgba(103,232,249,.05));box-shadow:0 0 24px rgba(103,232,249,.45)}
.truck:after{content:"";position:absolute;left:48px;top:20px;width:20px;height:18px;border:2px solid var(--cyan);border-radius:6px;background:rgba(103,232,249,.18)}
.wheels{position:absolute;left:0;right:0;bottom:2px;height:14px}
.wheels i{position:absolute;width:14px;height:14px;border-radius:50%;border:3px solid var(--cyan2);background:#06222b}
.wheels i:first-child{left:10px}.wheels i:last-child{right:8px}
h1{margin:0;font-size:clamp(28px,5vw,44px);letter-spacing:-.02em}h1 .n{color:var(--cyan)}
.sub{color:var(--muted);max-width:640px;margin:6px 0 0;line-height:1.45}
.pill{display:inline-block;margin-top:10px;padding:4px 12px;border:1px solid var(--line);border-radius:999px;color:var(--cyan);font-size:12.5px;background:var(--panel)}
.langs{display:flex;gap:6px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:5px}
.langs button{border:0;background:transparent;color:var(--muted);padding:7px 16px;border-radius:999px;font-weight:700;cursor:pointer;font-size:14px}
.langs button.on{background:var(--cyan);color:#06303c}
.lane{margin:26px 0 6px;background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:20px 22px 16px;backdrop-filter:blur(8px);overflow:hidden}
.track{position:relative;height:34px}
.track:before{content:"";position:absolute;left:0;right:0;top:15px;height:4px;border-radius:99px;background:repeating-linear-gradient(90deg,var(--cyan2) 0 26px,transparent 26px 44px);opacity:.75}
.stop{position:absolute;top:6px;width:22px;height:22px;margin-left:-11px;border-radius:50%;border:3px solid var(--cyan);background:#06222b;box-shadow:0 0 14px rgba(103,232,249,.55)}
.stop.risk{border-color:var(--yellow)}.stop.off{border-color:var(--rose)}
.lane .cap{display:flex;flex-wrap:wrap;gap:6px 18px;color:var(--muted);font-size:13px}
.lane .cap b{color:var(--text)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:14px;margin:18px 0}
.stat{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:16px 18px;backdrop-filter:blur(8px)}
.stat .v{font-size:38px;font-weight:800;color:var(--cyan);line-height:1;overflow-wrap:anywhere}
.stat .k{color:var(--muted);font-size:13px;margin-top:6px}
h2{font-size:20px;margin:26px 0 12px}
.manifest{display:flex;flex-direction:column;gap:12px}
.route{background:linear-gradient(120deg,var(--panel2),var(--panel));border:1px solid var(--line);border-radius:20px;padding:16px 18px;display:grid;grid-template-columns:minmax(min(100%,190px),1.2fr) minmax(min(100%,220px),2fr) minmax(min(100%,150px),1fr);gap:14px 22px;align-items:center}
.route .name{font-size:18px;font-weight:750;overflow-wrap:anywhere}
.badge{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid var(--line);margin-top:7px}
.b-on-track{color:var(--cyan)}.b-at-risk{color:var(--yellow)}.b-off-track{color:var(--rose)}
.big{font-size:34px;font-weight:850;line-height:1}.big small{font-size:13px;color:var(--muted)}
.meter{position:relative;height:9px;border-radius:99px;background:#0a2e3a;margin:9px 0 5px}
.meter i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--cyan2),var(--cyan))}
.meter .mark{position:absolute;top:-4px;width:3px;height:17px;background:#fff;border-radius:2px}
.rows{color:var(--muted);font-size:13.5px;line-height:1.65}
.rows b{color:var(--text);float:right}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:18px}
textarea{width:100%;min-height:130px;background:#06222b;border:1px solid var(--line);border-radius:14px;color:var(--text);padding:12px;font-family:ui-monospace,monospace;font-size:13.5px}
.btn{background:var(--cyan);color:#06303c;border:0;border-radius:999px;padding:11px 22px;font-weight:800;cursor:pointer;font-size:15px;margin-top:12px}
.btn.ghost{background:transparent;color:var(--cyan);border:1px solid var(--cyan2)}
#result{margin-top:14px;white-space:pre-wrap;line-height:1.55}
.muted{color:var(--muted)}footer{margin-top:30px;color:var(--muted);font-size:13px;line-height:1.6}
ul.rec{margin:8px 0;padding-left:20px;line-height:1.6}
</style>
</head>
<body>
<div class="wrap">
<header>
  <div class="brand"><div class="truck" aria-hidden="true"><span class="wheels"><i></i><i></i></span></div>
    <div><h1><span class="n">ARA 1217</span> · <span data-i18n="title"></span></h1>
    <p class="sub" data-i18n="subtitle"></p>
    <span class="pill" data-i18n="pill"></span></div>
  </div>
  <nav class="langs" aria-label="Language">
    <button type="button" data-lang="en">EN</button>
    <button type="button" data-lang="pt">PT</button>
    <button type="button" data-lang="es">ES</button>
  </nav>
</header>

<section class="lane" id="lane"><p class="muted" data-i18n="loading"></p></section>
<section class="stats" id="stats"></section>

<h2 data-i18n="routes"></h2>
<div class="manifest" id="manifest"></div>
<p><button class="btn ghost" id="reload" type="button" data-i18n="loadDemo"></button></p>

<h2 data-i18n="targets"></h2>
<div class="panel" id="targets"></div>

<h2 data-i18n="analyzeTitle"></h2>
<div class="panel">
  <p class="muted" data-i18n="analyzeHint"></p>
  <textarea id="json" spellcheck="false">{"routes":[{"name":"North Loop","planned":120,"delivered":119,"onTime":116,"cost":5040,"km":1260},{"name":"Mountain Pass","planned":45,"delivered":40,"onTime":33,"cost":3960,"km":720}],"targets":{"otifPct":95,"costPerKm":4.5}}</textarea>
  <button class="btn" id="analyze" type="button" data-i18n="analyze"></button>
  <div id="result" aria-live="polite"></div>
</div>

<footer><p data-i18n="limits"></p><p data-i18n="footer"></p></footer>
</div>
<script id="i18n-data" type="application/json">${i18nJson}</script>
<script>
var I18N = JSON.parse(document.getElementById("i18n-data").textContent);
var lang = localStorage.getItem("ara1217-lang") || "en";
if (!I18N[lang]) lang = "en";
var data = null;
function t(k){ return I18N[lang][k] || k; }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
var REC = {"fix-off-track-routes-first":"rec_fix","raise-otif-toward-target":"rec_otif","bring-cost-per-km-down":"rec_cost","close-the-delivery-gap":"rec_delivery","keep-the-fleet-on-track":"rec_keep"};
function statusKey(s){ return "status_" + s.replace(/-/g, "_"); }
function render(){
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.title = "ARA 1217 · " + t("title");
  document.querySelectorAll("[data-i18n]").forEach(function(el){ el.textContent = t(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-lang]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-lang") === lang); });
  if (!data) return;
  var s = data.totals, tg = data.targets;
  var stops = data.routes.map(function(r, i){
    var left = data.routes.length === 1 ? 50 : 4 + (92 * i) / (data.routes.length - 1);
    var cls = r.status === "on-track" ? "stop" : r.status === "at-risk" ? "stop risk" : "stop off";
    return '<span class="' + cls + '" style="left:' + left + '%" title="' + esc(r.name) + '"></span>';
  }).join("");
  document.getElementById("lane").innerHTML = '<div class="track">' + stops + '</div>' +
    '<div class="cap"><span>' + t("best") + ' <b>' + esc(s.bestOtifRoute) + '</b></span>' +
    '<span>' + t("worst") + ' <b>' + esc(s.worstOtifRoute) + '</b></span>' +
    '<span>' + t("cheapest") + ' <b>' + esc(s.cheapestRoute) + '</b></span></div>';
  document.getElementById("stats").innerHTML =
    stat(s.otifPct + "%", t("kpiOtif")) + stat(s.deliveryRatePct + "%", t("kpiDelivery")) +
    stat(s.costPerKm, t("kpiCostKm")) + stat(s.routeCount, t("kpiRoutes"));
  document.getElementById("manifest").innerHTML = data.routes.map(function(r){
    return '<article class="route"><div><div class="name">' + esc(r.name) + '</div>' +
      '<span class="badge b-' + r.status + '">' + t(statusKey(r.status)) + '</span></div>' +
      '<div><div class="big">' + r.otifPct + '%<small> ' + t("otif") + '</small></div>' +
      '<div class="meter"><i style="width:' + Math.min(100, r.otifPct) + '%"></i><span class="mark" style="left:' + tg.otifPct + '%"></span></div>' +
      '<div class="rows">' + t("progress") + ' <b>' + r.otifProgressPct + '%</b></div></div>' +
      '<div class="rows">' + t("delivery") + ' <b>' + r.deliveryRatePct + '%</b><br>' +
      t("costKm") + ' <b>' + r.costPerKm + '</b><br>' +
      t("planned") + '/' + t("delivered") + ' <b>' + r.planned + '/' + r.delivered + '</b><br>' +
      r.km + ' ' + t("km") + ' <b>' + t("cost") + ' ' + r.cost + '</b></div></article>';
  }).join("");
  document.getElementById("targets").innerHTML =
    '<div class="rows" style="font-size:15px">' + t("targetOtif") + ' <b>' + tg.otifPct + '%</b><br>' +
    t("targetCost") + ' <b>' + tg.costPerKm + '</b><br>' +
    t("progress") + ' — ' + t("otif") + ' <b>' + s.otifProgressPct + '%</b><br>' +
    t("progress") + ' — ' + t("costKm") + ' <b>' + s.costProgressPct + '%</b></div>' +
    '<h3>' + t("recommendations") + '</h3><ul class="rec">' +
    s.recommendations.map(function(r){ return '<li>' + t(REC[r] || r) + '</li>'; }).join("") + '</ul>';
}
function stat(v, k){ return '<div class="stat"><div class="v">' + v + '</div><div class="k">' + k + '</div></div>'; }
function loadDemo(){
  fetch("/api/demo").then(function(r){ return r.json(); }).then(function(d){ data = d; render(); })
    .catch(function(){ document.getElementById("lane").innerHTML = '<p class="muted">' + t("error") + '</p>'; });
}
document.querySelectorAll("[data-lang]").forEach(function(b){
  b.addEventListener("click", function(){ lang = b.getAttribute("data-lang"); localStorage.setItem("ara1217-lang", lang); render(); });
});
document.getElementById("reload").addEventListener("click", loadDemo);
document.getElementById("analyze").addEventListener("click", function(){
  var payload;
  try { payload = JSON.parse(document.getElementById("json").value); }
  catch (e) { document.getElementById("result").textContent = t("error"); return; }
  fetch("/api/analyze", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) })
    .then(function(r){ return r.json().then(function(d){ if (!r.ok) throw new Error(d.error || "error"); return d; }); })
    .then(function(d){
      data = d; render();
      var s = d.totals;
      document.getElementById("result").textContent = t("result") + ": " + t("otif") + " " + s.otifPct + "% · " +
        t("delivery") + " " + s.deliveryRatePct + "% · " + t("costKm") + " " + s.costPerKm + " · " + t(statusKey(s.status));
    })
    .catch(function(){ document.getElementById("result").textContent = t("error"); });
});
render(); loadDemo();
</script>
</body>
</html>
`;
}
