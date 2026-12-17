# ARA 1217 · Painel de Logística

[English](README.md) · **Português** · [Español](README.es.md)

![Demo do ARA 1217 Painel de Logística](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo do ARA 1217" width="96" align="left">

**Números e metas da frota num olhar — taxa de entrega, OTIF e custo
por km, por rota e no total, calculados localmente a partir dos
números que você fornece.**

O ARA 1217 visualiza números e metas de logística: você entrega rotas
com entregas planejadas / realizadas / no prazo, custo e km, mais as
metas `{otifPct, costPerKm}`, e ele devolve por rota e no total a taxa
de entrega, a pontualidade, o OTIF, o custo por km e por entrega, o
progresso vs metas e um status (no rumo / em risco / fora do rumo).
Tudo roda na sua máquina: sem conta, sem telemetria, sem rede externa,
zero dependências (só a biblioteca padrão do Node 22+).

<br clear="left">

![Painel de frota com pista de rotas, KPIs e manifesto](assets/print.png)

## O que faz

- **Por rota e no total** — taxa de entrega (`delivered/planned`),
  pontualidade (`onTime/delivered`), OTIF (`onTime/planned`: a entrega
  só conta se chegou no prazo), custo por km (`cost/km`) e custo por
  entrega.
- **Progresso vs metas** — progresso de OTIF (`otif/meta`) e de custo
  (`meta/costPerKm`, acima de 100% significa abaixo da meta), com
  lacunas em pontos percentuais / por cento.
- **Status** — `on-track` quando o OTIF está na meta ou acima e o
  custo/km na meta ou abaixo; `at-risk` quando o OTIF está no máximo
  5 pp abaixo da meta e o custo/km no máximo 10% acima; `off-track`
  nos demais casos.
- **Resumo da frota** — totais ponderados, contagem por status, melhor
  e pior rota em OTIF, rota mais barata por km e recomendações.
- **Painel de frota trilíngue** — interface completa em inglês
  (padrão), português e espanhol, com seletor EN/PT/ES visível e
  preferência salva em `localStorage`. O herói é uma pista de rotas
  com uma parada de status por rota, números grandes de KPI e um
  manifesto largo de rotas com medidores de OTIF marcados na meta;
  você também pode colar seu próprio JSON e analisar na página.

![OTIF por rota contra a meta, gerado pelo próprio agente](assets/grafico.svg)

## Exemplo real (demo determinística)

```console
$ ./bin/ara1217 demo --lang pt
ARA 1217 Logistics Panel — demo (rotas fictícias) (2026-12-17)
Rotas: 6 · Planejadas: 555 · Entregues: 537 · Entrega: 96.76% · OTIF: 90.99% · Custo/km: 4.73
Metas: OTIF 95% · Custo/km 4.5 · no rumo 3 · em risco 1 · fora do rumo 2

Rotas (entrega / OTIF / custo por km / status):
  North Loop         Entrega  99.17%  OTIF  96.67%  Custo/km     4  no rumo
  Harbor Run         Entrega    100%  OTIF  96.67%  Custo/km   4.5  no rumo
  Airport Shuttle    Entrega  96.67%  OTIF     91.67%  Custo/km  4.95  em risco
  Old Town Drops     Entrega  93.57%  OTIF  84.29%  Custo/km   5.5  fora do rumo
  Mountain Pass      Entrega  88.89%  OTIF  73.33%  Custo/km   5.5  fora do rumo
  South Depot Link   Entrega     99%  OTIF     96%  Custo/km   4.5  no rumo

Melhor OTIF: Harbor Run · Pior OTIF: Mountain Pass · Menor custo por km: North Loop
Recomendações: corrigir primeiro as rotas fora do rumo; elevar o OTIF rumo à meta; reduzir o custo por km; fechar a lacuna de entregas
Nota: painel local de indicadores sobre números que você fornece —
não substitui TMS/ERP nem decisão operacional profissional.
```

A demo é offline e determinística: 6 rotas fictícias, data de
referência fixa 2026-12-17, metas OTIF 95% e custo/km 4.5.

## Como rodar

Requer Node 22+ (type stripping nativo de TypeScript). Sem etapa de
instalação, zero dependências.

```console
./bin/ara1217 demo                          # demo offline
./bin/ara1217 demo --json                   # a mesma demo em JSON
./bin/ara1217 demo --lang pt                # relatório em pt (en|pt|es)
./bin/ara1217 analyze exemplo/rotas.json    # analisa suas rotas
./bin/ara1217 analyze arquivo.json --json   # análise completa em JSON
./bin/ara1217 grafico                       # imprime assets/grafico.svg
./bin/ara1217 serve                         # painel em http://127.0.0.1:12170/
./bin/ara1217 --version
```

JSON de entrada:

```json
{"routes":[{"name":"North Loop","planned":120,"delivered":119,
"onTime":116,"cost":5040,"km":1260}],
"targets":{"otifPct":95,"costPerKm":4.5}}
```

As metas são opcionais (padrão: OTIF 95%, custo/km 4.5). Um array puro
de rotas também é aceito. Validação: `planned > 0`, `km > 0`,
`delivered/onTime/cost >= 0`, `onTime <= delivered`, `name` não vazio.

## API (só local, 127.0.0.1:12170)

- `GET /api/health` → `{"ok":true,"agente":"ara1217","porta":12170}`
- `GET /api/demo` → a análise da demo fictícia em JSON
- `POST /api/analyze` → corpo é o JSON de entrada acima; devolve a
  análise completa (400 com `{"ok":false,"error":...}` se inválido)
- `GET /` → a página trilíngue do painel de frota

## Testes

```console
make check   # node --test tests/*.test.ts + diff do grafico + demo + exemplo
```

Os testes cobrem a matemática dos indicadores e os limites de status,
totais ponderados, validação, demo e gráfico determinísticos, a API
HTTP e os três idiomas (conjuntos de chaves i18n idênticos, seletor,
inglês padrão, localStorage, os três READMEs se linkando).

## Privacidade

Local e privado por desenho: o servidor escuta só em `127.0.0.1`, sem
conta, sem telemetria, sem CDN e sem rede externa. Os números das suas
rotas nunca saem desta máquina.

## Limites honestos

É um painel local de indicadores sobre números que você fornece. O
OTIF aqui é o proxy documentado `onTime/planned` — ele não sabe nada
de completude do pedido, avarias, devoluções ou nível de serviço além
do que você digita. Não substitui TMS/ERP nem decisão operacional
profissional, e as rotas da demo são fictícias.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
