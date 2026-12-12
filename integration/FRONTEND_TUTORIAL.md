# Tutorial: cum legi backend-ul VYBE de frontend

Exemplele sunt în TypeScript cu React. Stratul de API (pasul 3) merge în orice framework.

## 0. Regula cea mai importantă: trei feluri de date

| Fel | ID artist | Ce este | Cum o etichetezi în UI |
| --- | --- | --- | --- |
| Catalog sintetic | `vybe-001` | 120 artiști **fictivi**, cu toate analizele | „Date demo (simulate)” |
| Interes public | `vybe-real-…` | artiști **reali**, vizualizări Wikipedia | „Vizualizări Wikipedia” |
| Streaming real | `vybe-real-…` | cere un export autorizat, care încă nu există | „Indisponibil” |

Nu numi niciodată vizualizările Wikipedia „ascultări” sau „stream-uri”. Nu amesteca artiștii fictivi cu cei reali în aceeași listă.

## 1. Pornește backend-ul

În folderul `vybe-intelligence`:

```powershell
.\.tools\uv.exe run --locked python -m app
```

Documentația interactivă: http://localhost:8000/docs

**CORS.** Backend-ul acceptă implicit doar porturile `3000` și `8501` și doar cereri `GET`. Dacă folosești Vite (port `5173`), creează `.env` în folderul backend-ului, apoi repornește-l:

```dotenv
CORS_ORIGINS=["http://localhost:5173"]
```

## 2. Pregătește frontend-ul

Copiază `integration/types.ts` în proiectul tău ca `src/api/types.ts`. Când backend-ul se schimbă, copiază-l din nou. Apoi adaugă în `.env` din frontend:

```dotenv
VITE_API_URL=http://localhost:8000/api/v1/intelligence
```

(În Next.js: `NEXT_PUBLIC_API_URL`, citit cu `process.env.NEXT_PUBLIC_API_URL`.)

## 3. Stratul de API

`src/api/client.ts`:

```ts
import type * as T from "./types";

const BASE: string = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1/intelligence";

type Query = Record<string, string | number | boolean | string[] | undefined>;

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function get<R>(path: string, query: Query = {}, signal?: AbortSignal): Promise<R> {
  const url = new URL(BASE + path);
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) {
      url.searchParams.append(key, String(item));
    }
  }
  let response = await fetch(url, { signal });
  // Prognozele reale au doar 2 locuri simultane; reîncearcă o dată.
  if (response.status === 503 && response.headers.has("Retry-After")) {
    await new Promise((done) => setTimeout(done, 2000));
    response = await fetch(url, { signal });
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    // La 404 `detail` este text, la 422 este o listă de erori.
    const detail = Array.isArray(body?.detail)
      ? body.detail.map((item: { msg: string }) => item.msg).join("; ")
      : (body?.detail ?? response.statusText);
    throw new ApiError(response.status, detail);
  }
  return response.json() as Promise<R>;
}

const real = (id: string) => `/real/artists/${id}`;

export const api = {
  // Catalog sintetic
  artists: (limit = 20, offset = 0, signal?: AbortSignal) =>
    get<T.ArtistPage>("/artists", { limit, offset }, signal),
  history: (id: string, limit: number, offset: number, signal?: AbortSignal) =>
    get<T.ArtistHistory>(`/artists/${id}/history`, { limit, offset }, signal),
  intelligence: (id: string, include: T.ArtistSection[], signal?: AbortSignal) =>
    get<T.ArtistIntelligence>(`/artists/${id}/intelligence`, { include }, signal),
  forecast: (id: string, horizon_days: 7 | 14 | 30, signal?: AbortSignal) =>
    get<T.ArtistForecast>(`/artists/${id}/forecast`, { horizon_days }, signal),
  overview: (include: T.CatalogSection[], signal?: AbortSignal) =>
    get<T.CatalogOverview>("/catalog/overview", { include }, signal),

  // Artiști reali
  searchReal: (q: string, signal?: AbortSignal) =>
    get<T.RealSearch>("/real/artists/search", { q, limit: 10, live: false }, signal),
  realArtist: (id: string, signal?: AbortSignal) => get<T.RealProfile>(real(id), {}, signal),
  views: (id: string, limit = 60, offset = 120, signal?: AbortSignal) =>
    get<T.PublicInterestHistory>(`${real(id)}/public-interest`, { limit, offset }, signal),
  viewsIntelligence: (id: string, signal?: AbortSignal) =>
    get<T.PublicInterestIntelligence>(`${real(id)}/public-interest/intelligence`, {}, signal),
  viewsForecast: (id: string, horizon_days: 7 | 14 | 30, signal?: AbortSignal) =>
    get<T.PublicInterestForecast>(`${real(id)}/public-interest/forecast`, { horizon_days }, signal),
};
```

## 4. Un hook pentru încărcare și erori

`src/api/useApi.ts`:

```ts
import { useEffect, useState } from "react";

export function useApi<R>(load: (signal: AbortSignal) => Promise<R>, key: string) {
  const [state, setState] = useState<{ key: string; data?: R; error?: string }>({ key });

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => setState({ key, data }),
      (error: Error) => {
        if (!controller.signal.aborted) setState({ key, error: error.message });
      },
    );
    return () => controller.abort();
  }, [key]);

  // Nu arăta datele artistului anterior cât timp se încarcă cel nou.
  return state.key === key ? state : { key, data: undefined, error: undefined };
}
```

`key` trebuie să conțină toți parametrii cererii (ID, pagină, orizont).

## 5. Pagina cu lista de artiști (demo)

```tsx
import { useState } from "react";
import { api } from "../api/client";
import { useApi } from "../api/useApi";

export function ArtistList({ onSelect }: { onSelect: (id: string) => void }) {
  const [offset, setOffset] = useState(0);
  const { data, error } = useApi((signal) => api.artists(20, offset, signal), `artists:${offset}`);

  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Se încarcă…</p>;
  return (
    <section>
      <small>Date demo (simulate)</small>
      <ul>
        {data.items.map((artist) => (
          <li key={artist.artist_id}>
            <button onClick={() => onSelect(artist.artist_id)}>
              {artist.name} · {artist.genre} · {artist.country}
            </button>
          </li>
        ))}
      </ul>
      <button disabled={offset === 0} onClick={() => setOffset(offset - 20)}>Înapoi</button>
      <button disabled={offset + 20 >= data.total} onClick={() => setOffset(offset + 20)}>
        Înainte
      </button>
    </section>
  );
}
```

## 6. Pagina unui artist: o singură cerere

Endpoint-ul `intelligence` întoarce secțiuni. **Fiecare secțiune are propriul `status`**, iar `data` poate fi `null`.

```tsx
import type { ReactNode } from "react";
import { api } from "../api/client";
import { useApi } from "../api/useApi";
import type { AnalyticalSection } from "../api/types";

function Section<D>({ title, section, children }: {
  title: string;
  section: AnalyticalSection<D>;
  children: (data: D) => ReactNode;
}) {
  return (
    <article>
      <h3>{title}</h3>
      {section.data ? children(section.data) : <p>Indisponibil: {section.reason ?? section.status}</p>}
    </article>
  );
}

export function ArtistPage({ id }: { id: string }) {
  const { data, error } = useApi(
    (signal) => api.intelligence(id, ["activity", "breakout", "lifecycle"], signal),
    `artist:${id}`,
  );
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Se încarcă…</p>;
  return (
    <main>
      <h2>{data.artist_name}</h2>
      <small>Date demo, până la {data.as_of}</small>
      <Section title="Activitate" section={data.sections.activity}>
        {(a) => <p>{a.observed_streams?.toLocaleString() ?? "—"} stream-uri simulate</p>}
      </Section>
      <Section title="Potențial" section={data.sections.breakout}>
        {(b) => <p>{b.final_score?.toFixed(1) ?? "—"} / 100 · {b.category ?? "—"}</p>}
      </Section>
      <Section title="Etapă" section={data.sections.lifecycle}>
        {(l) => <p>{l.current_state}</p>}
      </Section>
    </main>
  );
}
```

Scorul de potențial este o euristică experimentală, nu o probabilitate de succes. Nu îl afișa ca procent.

## 7. Graficul: istoric + prognoză

În `src/api/chart.ts` pregătești un singur șir de puncte, pe care îl dai oricărei librării de grafice (Recharts, Chart.js):

```ts
import { api } from "./client";

export interface ChartPoint {
  date: string;
  actual?: number;
  forecast?: number;
  range?: [number, number];
}

export async function chartData(id: string, signal?: AbortSignal): Promise<ChartPoint[]> {
  // Istoricul are 180 de zile; offset 120 aduce ultimele 60.
  const [history, forecast] = await Promise.all([
    api.history(id, 60, 120, signal),
    api.forecast(id, 14, signal),
  ]);
  return [
    ...history.items.map((row) => ({ date: row.date, actual: row.streams })),
    ...forecast.forecast_points.map((point) => ({
      date: point.date,
      forecast: point.predicted_value,
      range:
        point.lower_bound !== null && point.upper_bound !== null
          ? ([point.lower_bound, point.upper_bound] as [number, number])
          : undefined,
    })),
  ];
}
```

Desenează `actual` cu linie continuă, `forecast` cu linie punctată și `range` ca bandă. Scrie lângă grafic „Prognoză experimentală”. Dacă `availability` este `"unavailable"`, afișează `unavailable_reason`.

## 8. Dashboard

`api.overview(["breakout", "market", "lifecycle"])` întoarce totalurile catalogului și secțiunile cerute (fără `include` vin ca `not_requested`), cu același tipar `status` / `data` ca la pasul 6. O singură cerere ajunge pentru prima pagină.

## 9. Artiști reali

Flux: căutare → alegi artistul → vizualizări + prognoză.

```tsx
import { useState } from "react";
import { api } from "../api/client";
import { useApi } from "../api/useApi";

export function RealSearch({ onSelect }: { onSelect: (id: string) => void }) {
  const [q, setQ] = useState("");
  const { data } = useApi(
    (signal) => (q.length >= 2 ? api.searchReal(q, signal) : Promise.resolve(null)),
    `search:${q}`,
  );
  return (
    <section>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Caută un artist real" />
      {data?.items.map((item) => (
        <button key={item.artist.artist_id} onClick={() => onSelect(item.artist.artist_id)}>
          {item.artist.name}
        </button>
      ))}
    </section>
  );
}

export function RealArtist({ id }: { id: string }) {
  const { data, error } = useApi(
    (signal) => Promise.all([api.views(id, 60, 120, signal), api.viewsForecast(id, 14, signal)]),
    `real:${id}`,
  );
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Se încarcă…</p>;
  const [history, forecast] = data;
  if (history.availability.status === "unavailable") {
    return <p>Indisponibil: {history.availability.reason}</p>;
  }
  const last = history.items.at(-1);
  const next = forecast.points.at(-1);
  return (
    <main>
      <h2>{history.artist.name}</h2>
      <small>Vizualizări Wikipedia, nu ascultări. Sursa: Wikimedia (CC0).</small>
      <p>{last?.date}: {last?.public_interest_views?.toLocaleString() ?? "lipsă"}</p>
      <p>Estimare {next?.date}: {next ? Math.round(next.value).toLocaleString() : "indisponibilă"}</p>
    </main>
  );
}
```

`live: false` caută doar în cei 100 de artiști cu date. Cu `live: true` backend-ul întreabă Wikidata (maximum o cerere pe secundă, deci folosește un buton, nu căutare la fiecare tastă), iar artiștii găsiți astfel nu au vizualizări.

## 10. Legi totul

```tsx
import { useState } from "react";
import { ArtistList } from "./pages/ArtistList";
import { ArtistPage } from "./pages/ArtistPage";
import { RealArtist, RealSearch } from "./pages/Real";

export default function App() {
  const [demo, setDemo] = useState<string>();
  const [real, setReal] = useState<string>();
  return (
    <>
      <h1>Demo (date simulate)</h1>
      <ArtistList onSelect={setDemo} />
      {demo && <ArtistPage id={demo} />}
      <h1>Artiști reali: interes public</h1>
      <RealSearch onSelect={setReal} />
      {real && <RealArtist id={real} />}
    </>
  );
}
```

Fișiere: `src/api/{types,client}.ts`, `src/api/useApi.ts`, `src/pages/{ArtistList,ArtistPage,Real}.tsx`, `src/api/chart.ts` (pasul 7).

## Checklist înainte de demo

- Fiecare ecran spune ce fel de date arată.
- `null` se afișează ca „lipsă” sau „—”, niciodată ca `0`.
- Fiecare secțiune indisponibilă arată motivul.
- Prognozele sunt marcate „experimentale”.
- Nu calculezi „acuratețe = 100% − WAPE”.
