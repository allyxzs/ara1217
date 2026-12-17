// main.ts — CLI of ARA 1217 Logistics Panel (Painel de Logística).
//
//   bin/ara1217 demo [--json] [--lang en|pt|es]
//   bin/ara1217 analyze exemplo/rotas.json [--json] [--lang en|pt|es]
//   bin/ara1217 grafico [file.svg]
//   bin/ara1217 serve [--porta 12170]
//   bin/ara1217 --version

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analisar, ErroLogistica } from "./logistica.ts";
import { executarDemo, relatorio } from "./demo.ts";
import type { IdiomaCli } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 1217 · Logistics Panel ${VERSAO}
Fleet numbers and targets at a glance — local and private.

Give it routes with planned / delivered / on-time deliveries, cost and
km, plus targets {otifPct, costPerKm}, and it returns per route and in
total: delivery rate, on-time rate, OTIF (onTime/planned), cost per km
and per delivery, progress vs targets and a status (on-track / at-risk
/ off-track). A local indicator panel: it does not replace a TMS/ERP
or professional operations decisions.

Usage:
  ./bin/ara1217 demo                          offline demo (fictional routes)
  ./bin/ara1217 demo --json                   the same demo as JSON
  ./bin/ara1217 demo --lang pt                report in Portuguese (en|pt|es)
  ./bin/ara1217 analyze exemplo/rotas.json    analyze routes from a JSON file
  ./bin/ara1217 analyze file.json --json      full analysis as JSON
  ./bin/ara1217 grafico                       print assets/grafico.svg
  ./bin/ara1217 grafico out.svg               write the chart to out.svg
  ./bin/ara1217 serve                         panel at http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara1217 --version                     version
  ./bin/ara1217 help                          this help

Input JSON: {"routes":[{"name":"North Loop","planned":120,
"delivered":119,"onTime":116,"cost":5040,"km":1260}],
"targets":{"otifPct":95,"costPerKm":4.5}}
Targets are optional (defaults: OTIF 95%, cost/km 4.5).
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

function idioma(args: string[]): IdiomaCli {
  const v = opcao(args, "--lang") ?? "en";
  if (v !== "en" && v !== "pt" && v !== "es")
    throw new ErroLogistica("--lang must be en, pt or es");
  return v;
}

export function main(argv: string[]): number {
  const [cmd, ...rest] = argv;
  try {
    if (cmd === "--version" || cmd === "-v" || cmd === "version") {
      console.log(`ara1217 ${VERSAO}`);
    } else if (cmd === undefined || cmd === "help" || cmd === "--help" || cmd === "-h") {
      console.log(AJUDA);
    } else if (cmd === "demo") {
      const demo = executarDemo();
      console.log(rest.includes("--json") ? JSON.stringify(demo, null, 2) : relatorio(demo, idioma(rest)).trimEnd());
    } else if (cmd === "analyze" || cmd === "analisar") {
      const file = rest.find((a) => !a.startsWith("--") && a !== opcao(rest, "--lang"));
      if (!file) throw new ErroLogistica("usage: ara1217 analyze <routes.json> [--json] [--lang en|pt|es]");
      let parsed: unknown;
      try { parsed = JSON.parse(readFileSync(file, "utf-8")); }
      catch (e) { throw new ErroLogistica(`could not read JSON from ${file}: ${(e as Error).message}`); }
      const analise = analisar(parsed);
      const titulo = { en: `analysis of ${file}`, pt: `análise de ${file}`, es: `análisis de ${file}` }[idioma(rest)];
      console.log(rest.includes("--json") ? JSON.stringify(analise, null, 2) : relatorio(analise, idioma(rest), titulo).trimEnd());
    } else if (cmd === "grafico") {
      const svg = gerarGrafico();
      const file = rest.find((a) => !a.startsWith("--"));
      if (file) { writeFileSync(file, svg); console.log(`wrote ${file}`); }
      else process.stdout.write(svg);
    } else if (cmd === "serve") {
      const porta = Number(opcao(rest, "--porta") ?? opcao(rest, "--port") ?? PORTA_PADRAO);
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535)
        throw new ErroLogistica("--porta must be an integer 1..65535");
      servir(porta);
    } else {
      console.error(`unknown command: ${cmd}\n\n${AJUDA}`);
      return 2;
    }
    return 0;
  } catch (e) {
    console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
