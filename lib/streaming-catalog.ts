import type { Film, Offer } from "./films";
import { titleContainsQuery } from "./title-search";

const apiBase = "https://api.movieofthenight.com/v4";
const serviceId = /^[a-z0-9_-]{1,32}$/;

interface ApiService {
  id: string;
  name: string;
  homePage?: string;
  imageSet?: { lightThemeImage?: string };
  streamingOptionTypes?: { subscription?: boolean };
}

interface ApiOffer {
  service: ApiService;
  type: string;
  link: string;
  addon?: unknown;
}

interface ApiShow {
  id: string;
  showType: "movie" | "series";
  title: string;
  originalTitle?: string;
  releaseYear?: number;
  runtime?: number;
  overview?: string;
  genres?: { id: string; name: string }[];
  imageSet?: { verticalPoster?: Record<string, string> };
  streamingOptions?: { br?: ApiOffer[] };
}

const genres: Record<string, string> = {
  action: "Ação", adventure: "Aventura", animation: "Animação", comedy: "Comédia",
  crime: "Crime", documentary: "Documentário", drama: "Drama", family: "Família",
  fantasy: "Fantasia", history: "História", horror: "Terror", music: "Música",
  mystery: "Mistério", romance: "Romance", scifi: "Ficção científica", thriller: "Suspense",
  war: "Guerra", western: "Faroeste",
};

const providerDomains = new Map([
  ["netflix", ["netflix.com"]],
  ["prime", ["primevideo.com", "amazon.com.br"]],
  ["disney", ["disneyplus.com"]],
  ["hbo", ["hbomax.com", "max.com"]],
  ["apple", ["tv.apple.com"]],
  ["paramount", ["paramountplus.com"]],
  ["globoplay", ["globoplay.globo.com"]],
]);

function httpsUrl(value?: string) {
  if (typeof value !== "string" || !value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port) return url;
  } catch {}
}

function officialTitleUrl(item: ApiOffer) {
  const url = httpsUrl(item.link);
  if (!url || url.pathname === "/") return;

  const provider = httpsUrl(item.service.homePage);
  if (provider?.hostname === url.hostname && provider.pathname.replace(/\/$/, "") === url.pathname.replace(/\/$/, "")) return;

  const domains = providerDomains.get(item.service.id) ?? (provider ? [provider.hostname.replace(/^www\./, "")] : []);
  if (domains.some((domain) => url.hostname === domain || url.hostname.endsWith("." + domain))) return url.href;
}

async function apiGet<T>(path: string, key: string) {
  const response = await fetch(apiBase + path, {
    headers: { "X-API-Key": key },
    redirect: "error",
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw new Error("Fonte de disponibilidade indisponível");
  return await response.json() as T;
}

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": status === 200 ? "private, max-age=120" : "no-store" },
  });
}

function filmFromShow(show: ApiShow, selected: Set<string>): Film | undefined {
  if (show.showType !== "movie" || !show.id || !show.title) return;

  const offers = new Map<string, Offer>();
  for (const item of show.streamingOptions?.br ?? []) {
    const service = item.service?.id;
    if (!service || item.type !== "subscription" || item.addon || !selected.has(service) || offers.has(service)) continue;
    const url = officialTitleUrl(item);
    if (url) offers.set(service, { service, url });
  }
  if (!offers.size) return;

  const genre = show.genres?.[0];
  const poster = show.imageSet?.verticalPoster;
  return {
    id: show.id, title: show.title, original: show.originalTitle, year: show.releaseYear, runtime: show.runtime,
    genre: genre ? genres[genre.id] ?? genre.name : undefined, description: show.overview,
    image: httpsUrl(poster?.w480 ?? poster?.w360 ?? poster?.w720)?.href,
    offers: [...offers.values()],
  };
}

export async function serveCatalog(request: Request, key?: string) {
  if (request.method !== "GET") return new Response(null, { status: 405, headers: { Allow: "GET" } });
  const url = new URL(request.url);
  const listServices = url.pathname.endsWith("/services");
  if (!key?.trim()) return json(listServices ? [] : { status: "sample", films: [] });

  try {
    if (listServices) {
      const result = await apiGet<{ services: ApiService[] }>("/countries/br", key);
      return json(result.services
        .filter((item) => serviceId.test(item.id) && item.streamingOptionTypes?.subscription === true)
        .map((item) => ({ id: item.id, name: item.name, logo: httpsUrl(item.imageSet?.lightThemeImage)?.href })));
    }

    const selected = new Set((url.searchParams.get("services") ?? "")
      .split(",").filter((id) => serviceId.test(id)).slice(0, 32));
    if (!selected.size) return json({ status: "live", films: [] });

    const filters = new URLSearchParams({
      country: "br",
      show_type: "movie",
      catalogs: [...selected].map((id) => id + ".subscription").join(","),
    });
    const keyword = url.searchParams.get("q")?.trim().slice(0, 120);
    const cursor = url.searchParams.get("cursor")?.slice(0, 2048);
    if (keyword) filters.set("keyword", keyword);
    if (cursor) filters.set("cursor", cursor);

    const result = await apiGet<{ shows: ApiShow[]; hasMore: boolean; nextCursor?: string }>("/shows/search/filters?" + filters, key);
    return json({
      status: "live",
      // The provider's keyword filter can also match a synopsis.
      films: result.shows
        .map((show) => filmFromShow(show, selected))
        .filter((film) => film && (!keyword || titleContainsQuery(film, keyword))),
      nextCursor: result.hasMore ? result.nextCursor : undefined,
    });
  } catch {
    return json(listServices ? [] : { status: "offline", films: [] }, 503);
  }
}
