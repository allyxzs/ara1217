# ARA 1217 · Panel de Logística

[English](README.md) · [Português](README.pt-BR.md) · **Español**

![Demo del ARA 1217 Panel de Logística](assets/demo.gif)

<img src="assets/logo.svg" alt="Logo del ARA 1217" width="96" align="left">

**Números y metas de la flota de un vistazo — tasa de entrega, OTIF y
costo por km, por ruta y en total, calculados localmente a partir de
los números que tú proporcionas.**

ARA 1217 visualiza números y metas de logística: le entregas rutas con
entregas planificadas / realizadas / a tiempo, costo y km, más las
metas `{otifPct, costPerKm}`, y devuelve por ruta y en total la tasa
de entrega, la puntualidad, el OTIF, el costo por km y por entrega,
el progreso vs metas y un estado (en rumbo / en riesgo / fuera de
rumbo). Todo funciona en tu máquina: sin cuenta, sin telemetría, sin
red externa, cero dependencias (solo la biblioteca estándar de
Node 22+).

<br clear="left">

![Panel de flota con pista de rutas, KPIs y manifiesto](assets/print.png)

## Qué hace

- **Por ruta y en total** — tasa de entrega (`delivered/planned`),
  puntualidad (`onTime/delivered`), OTIF (`onTime/planned`: una
  entrega solo cuenta si llegó a tiempo), costo por km (`cost/km`) y
  costo por entrega.
- **Progreso vs metas** — progreso de OTIF (`otif/meta`) y de costo
  (`meta/costPerKm`, por encima del 100% significa por debajo de la
  meta), con brechas en puntos porcentuales / por ciento.
- **Estado** — `on-track` cuando el OTIF está en la meta o por encima
  y el costo/km en la meta o por debajo; `at-risk` cuando el OTIF
  está como máximo 5 pp por debajo de la meta y el costo/km como
  máximo 10% por encima; `off-track` en los demás casos.
- **Resumen de la flota** — totales ponderados, conteo por estado,
  mejor y peor ruta en OTIF, ruta más barata por km y recomendaciones.
- **Panel de flota trilingüe** — interfaz completa en inglés (por
  defecto), portugués y español, con selector EN/PT/ES visible y
  preferencia guardada en `localStorage`. El héroe es una pista de
  rutas con una parada de estado por ruta, números grandes de KPI y
  un manifiesto ancho de rutas con medidores de OTIF marcados en la
  meta; también puedes pegar tu propio JSON y analizarlo en la página.

![OTIF por ruta contra la meta, generado por el propio agente](assets/grafico.svg)

## Ejemplo real (demo determinista)

```console
$ ./bin/ara1217 demo --lang es
ARA 1217 Logistics Panel — demo (rutas ficticias) (2026-12-17)
Rutas: 6 · Planificadas: 555 · Entregadas: 537 · Entrega: 96.76% · OTIF: 90.99% · Costo/km: 4.73
Metas: OTIF 95% · Costo/km 4.5 · en rumbo 3 · en riesgo 1 · fuera de rumbo 2

Rutas (entrega / OTIF / costo por km / estado):
  North Loop         Entrega  99.17%  OTIF  96.67%  Costo/km     4  en rumbo
  Harbor Run         Entrega    100%  OTIF  96.67%  Costo/km   4.5  en rumbo
  Airport Shuttle    Entrega  96.67%  OTIF     91.67%  Costo/km  4.95  en riesgo
  Old Town Drops     Entrega  93.57%  OTIF  84.29%  Costo/km   5.5  fuera de rumbo
  Mountain Pass      Entrega  88.89%  OTIF  73.33%  Costo/km   5.5  fuera de rumbo
  South Depot Link   Entrega     99%  OTIF     96%  Costo/km   4.5  en rumbo

Mejor OTIF: Harbor Run · Peor OTIF: Mountain Pass · Menor costo por km: North Loop
Recomendaciones: corregir primero las rutas fuera de rumbo; elevar el OTIF hacia la meta; reducir el costo por km; cerrar la brecha de entregas
Nota: panel local de indicadores sobre números que tú proporcionas —
no reemplaza un TMS/ERP ni decisiones operativas profesionales.
```

La demo es offline y determinista: 6 rutas ficticias, fecha de
referencia fija 2026-12-17, metas OTIF 95% y costo/km 4.5.

## Cómo ejecutar

Requiere Node 22+ (type stripping nativo de TypeScript). Sin paso de
instalación, cero dependencias.

```console
./bin/ara1217 demo                          # demo offline
./bin/ara1217 demo --json                   # la misma demo en JSON
./bin/ara1217 demo --lang es                # informe en es (en|pt|es)
./bin/ara1217 analyze exemplo/rotas.json    # analiza tus rutas
./bin/ara1217 analyze archivo.json --json   # análisis completo en JSON
./bin/ara1217 grafico                       # imprime assets/grafico.svg
./bin/ara1217 serve                         # panel en http://127.0.0.1:12170/
./bin/ara1217 --version
```

JSON de entrada:

```json
{"routes":[{"name":"North Loop","planned":120,"delivered":119,
"onTime":116,"cost":5040,"km":1260}],
"targets":{"otifPct":95,"costPerKm":4.5}}
```

Las metas son opcionales (por defecto: OTIF 95%, costo/km 4.5).
También se acepta un array puro de rutas. Validación: `planned > 0`,
`km > 0`, `delivered/onTime/cost >= 0`, `onTime <= delivered`,
`name` no vacío.

## API (solo local, 127.0.0.1:12170)

- `GET /api/health` → `{"ok":true,"agente":"ara1217","porta":12170}`
- `GET /api/demo` → el análisis de la demo ficticia en JSON
- `POST /api/analyze` → el cuerpo es el JSON de entrada anterior;
  devuelve el análisis completo (400 con `{"ok":false,"error":...}`
  si es inválido)
- `GET /` → la página trilingüe del panel de flota

## Pruebas

```console
make check   # node --test tests/*.test.ts + diff del grafico + demo + ejemplo
```

Las pruebas cubren la matemática de los indicadores y los límites de
estado, totales ponderados, validación, demo y gráfico deterministas,
la API HTTP y los tres idiomas (conjuntos de claves i18n idénticos,
selector, inglés por defecto, localStorage, los tres READMEs
enlazándose entre sí).

## Privacidad

Local y privado por diseño: el servidor escucha solo en `127.0.0.1`,
sin cuenta, sin telemetría, sin CDN y sin red externa. Los números de
tus rutas nunca salen de esta máquina.

## Límites honestos

Es un panel local de indicadores sobre números que tú proporcionas.
El OTIF aquí es el proxy documentado `onTime/planned` — no sabe nada
de completitud del pedido, daños, devoluciones o nivel de servicio
más allá de lo que escribes. No reemplaza un TMS/ERP ni decisiones
operativas profesionales, y las rutas de la demo son ficticias.

## Licencia

MIT — Copyright (c) 2026 allyxzs. Ver [LICENSE](LICENSE).
