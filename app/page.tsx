"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { defaultServices, freeFilms, sampleFilms, services } from "../lib/films";
import type { Film, Service } from "../lib/films";
import { searchFilmTitles } from "../lib/title-search";

type View = "all" | "subscription" | "free";
type Catalog = { films: Film[]; nextCursor?: string; status: "sample" | "live" | "offline" };
type RequestResult = { key: string; selection: string; catalog: Catalog };
type LocalIndex = { selection: string; films: Film[] };

const views: { id: View; name: string }[] = [
  { id: "all", name: "Todos os filmes" },
  { id: "subscription", name: "Por assinatura" },
  { id: "free", name: "Grátis no app" },
];

const navigation: { id: View; name: string }[] = [
  { id: "all", name: "Explorar" },
  { id: "free", name: "Grátis" },
  { id: "subscription", name: "Minhas assinaturas" },
];

const preferenceKey = "my-my-films.services";
const preferenceEvent = "my-my-films:services";
const loadingCards = 5;

// Holds the choice for this visit when browser storage rejects writes.
let memoryPreference: string | undefined;

function readPreference() {
  if (memoryPreference !== undefined) return memoryPreference;
  try {
    return localStorage.getItem(preferenceKey);
  } catch {
    // Browser storage can be unavailable in some browsing modes.
    return null;
  }
}

function writePreference(ids: string[]) {
  const value = JSON.stringify(ids);
  try {
    localStorage.setItem(preferenceKey, value);
    memoryPreference = undefined;
  } catch {
    memoryPreference = value;
  }
  window.dispatchEvent(new Event(preferenceEvent));
}

function subscribePreference(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === preferenceKey || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(preferenceEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(preferenceEvent, onChange);
  };
}

function parsePreference(raw: string | null) {
  try {
    const saved: unknown = JSON.parse(raw ?? "null");
    if (Array.isArray(saved)) {
      return [...new Set(saved.filter((id): id is string => typeof id === "string" && /^[a-z0-9_-]{1,32}$/.test(id)))];
    }
  } catch {
    // A corrupted preference falls back to the default services.
  }
  return defaultServices;
}

function Icon({ name }: { name: "search" | "sliders" | "play" | "close" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {name === "search" && <><circle cx="10.5" cy="10.5" r="5.75" /><path d="m15 15 4 4" /></>}
      {name === "sliders" && <><path d="M4 7h5m4 0h7M4 17h10m4 0h2" /><circle cx="11" cy="7" r="2" /><circle cx="16" cy="17" r="2" /></>}
      {name === "play" && <path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none" />}
      {name === "close" && <path d="m6 6 12 12M18 6 6 18" />}
    </svg>
  );
}

function Modal({ children, name, onClose }: { children: ReactNode; name: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const previous = document.activeElement;
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  return (
    <dialog ref={ref} className="modal" aria-label={name}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal-inner">
        <button className="close-button" type="button" onClick={onClose} aria-label="Fechar"><Icon name="close" /></button>
        {children}
      </div>
    </dialog>
  );
}

function FilmCard({ film, options, open }: { film: Film; options: Service[]; open: (film: Film) => void }) {
  const info = (
    <>
      <span className="film-art">
        <span className="film-fallback" aria-hidden="true">{film.title}</span>
        {film.image && (
          <img key={film.image} src={film.image} alt="" loading="lazy"
            onError={(event) => { event.currentTarget.hidden = true; }} />
        )}
        <span className="film-badges" aria-hidden="true">
          {film.video ? <span className="film-badge"><Icon name="play" />Grátis</span> : film.offers.map(({ service }) => (
            <span className="film-badge" key={service}>{options.find(({ id }) => id === service)?.name ?? service}</span>
          ))}
        </span>
      </span>
      <span className="film-title">{film.title}</span>
      <span className="film-meta">{[film.year, film.genre].filter(Boolean).join(" · ")}</span>
    </>
  );

  const provider = film.offers.length === 1 && options.find(({ id }) => id === film.offers[0].service)?.name;
  const label = film.video
    ? "Assistir a " + film.title + " grátis no app"
    : provider ? "Assistir a " + film.title + " no serviço " + provider : "Escolher serviço para " + film.title;

  return (
    <article className="film-card">
      {film.offers.length === 1 && !film.video ? (
        <a className="film-link" aria-label={label} href={film.offers[0].url} target="_blank" rel="noopener noreferrer">{info}</a>
      ) : (
        <button className="film-link" aria-label={label} type="button" onClick={() => open(film)}>{info}</button>
      )}
    </article>
  );
}

async function readCatalog(query: string, selected: string, signal: AbortSignal, cursor?: string): Promise<Catalog> {
  const params = new URLSearchParams({ services: selected, q: query });
  if (cursor) params.set("cursor", cursor);
  const response = await fetch("/api/catalog?" + params, { signal });
  if (!response.ok) throw new Error("Falha ao consultar catálogo");
  return response.json();
}

function mergeFilms(existing: Film[], added: Film[]) {
  const byId = new Map(existing.map((film) => [film.id, film]));
  for (const film of added) byId.set(film.id, film);
  return [...byId.values()];
}

export default function Home() {
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");
  // The server cannot see the visitor's saved services, so the stored value stays undefined until hydration.
  const stored = useSyncExternalStore<string | null | undefined>(subscribePreference, readPreference, () => undefined);
  const ready = stored !== undefined;
  const selected = useMemo(() => parsePreference(stored ?? null), [stored]);
  const [options, setOptions] = useState(services);
  const [result, setResult] = useState<RequestResult>();
  const [index, setIndex] = useState<LocalIndex>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [active, setActive] = useState<Film>();
  const [moreLoading, setMoreLoading] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const pageRequest = useRef<AbortController>(null);

  const selectedIds = [...selected].sort().join(",");
  const keyword = query.trim();
  const requestKey = JSON.stringify([selectedIds, keyword]);
  const showSubscriptions = view !== "free";
  const current = result?.key === requestKey ? result.catalog : undefined;
  const status = current?.status ?? (result?.selection === selectedIds ? result.catalog.status : undefined);
  const loading = ready && showSubscriptions && Boolean(selectedIds) && !current;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalog/services", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : [])
      .then((items: unknown) => {
        if (!Array.isArray(items)) return;
        const available = new Map(services.map((service) => [service.id, service]));
        for (const item of items as Service[]) available.set(item.id, { ...available.get(item.id), ...item });
        setOptions([...available.values()]);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!ready || !showSubscriptions || !selectedIds) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const catalog = await readCatalog(keyword, selectedIds, controller.signal);
        if (controller.signal.aborted) return;
        setResult({ key: requestKey, selection: selectedIds, catalog });
        if (catalog.status === "live") {
          setIndex((previous) => ({
            selection: selectedIds,
            films: mergeFilms(previous?.selection === selectedIds ? previous.films : [], catalog.films),
          }));
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, selection: selectedIds, catalog: { films: [], status: "offline" } });
        }
      }
    }, keyword ? 280 : 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      pageRequest.current?.abort();
    };
  }, [ready, showSubscriptions, keyword, selectedIds, requestKey]);

  function changeView(next: View) {
    setView(next);
    setMoreError(false);
  }

  function toggleService(id: string) {
    setMoreError(false);
    writePreference(selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id]);
  }

  function play(film: Film) {
    setVideoError(false);
    setActive(film);
  }

  async function loadMore() {
    if (loading || pageRequest.current || !current?.nextCursor) return;
    const controller = new AbortController();
    pageRequest.current = controller;
    setMoreLoading(true);
    setMoreError(false);

    try {
      const page = await readCatalog(keyword, selectedIds, controller.signal, current.nextCursor);
      if (controller.signal.aborted) return;
      if (page.status !== "live") throw new Error("Catálogo indisponível");
      setResult({
        key: requestKey,
        selection: selectedIds,
        catalog: { ...page, films: mergeFilms(current.films, page.films) },
      });
      setIndex((previous) => ({
        selection: selectedIds,
        films: mergeFilms(previous?.selection === selectedIds ? previous.films : [], page.films),
      }));
    } catch {
      if (!controller.signal.aborted) setMoreError(true);
    } finally {
      if (pageRequest.current === controller) {
        pageRequest.current = null;
        setMoreLoading(false);
      }
    }
  }

  const known = index?.selection === selectedIds ? index.films : [];
  const sample = status === "sample" || status === "offline";
  const subscriptionFilms = sample ? sampleFilms : keyword ? mergeFilms(current?.films ?? [], known) : current?.films ?? [];
  const filmsToWatch = searchFilmTitles(subscriptionFilms.map((film) => ({
    ...film, offers: film.offers.filter((offer) => selected.includes(offer.service)),
  })).filter((film) => film.offers.length > 0), keyword);
  const openFilms = searchFilmTitles(freeFilms, keyword);
  const featured = freeFilms[0];
  const chosen = options.filter((service) => selected.includes(service.id));

  return (
    <>
      <a href="#catalogo" className="skip-link">Ir para o catálogo</a>
      <div className="shell">
        <header className="site-header">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true"><Icon name="play" /></span>
            myFilms
          </Link>
          <nav className="site-nav" aria-label="Principal">
            {navigation.map(({ id, name }) => (
              <a key={id} href="#catalogo" aria-current={view === id ? "true" : undefined} onClick={() => changeView(id)}>{name}</a>
            ))}
          </nav>
          <span className="region"><span className="sr-only">Catálogo do </span>Brasil</span>
        </header>

        <main>
          <section className="hero" aria-labelledby="hero-title">
            <img className="hero-image" src="/cinema.webp" alt="" fetchPriority="high" />
            <div className="hero-content">
              <h1 className="heading-1" id="hero-title">O que vamos<br />assistir?</h1>
              <a className="button button-primary" href="#catalogo">Explorar catálogo</a>
            </div>
            {featured && (
              <button className="featured-button" type="button" onClick={() => play(featured)}>
                <Icon name="play" />
                <span><strong>{featured.title}</strong><small>Grátis no app</small></span>
              </button>
            )}
          </section>

          <section className="catalog" id="catalogo" tabIndex={-1} aria-label="Catálogo de filmes">
            <section className="subscriptions" aria-labelledby="subscriptions-heading">
              <h2 id="subscriptions-heading">Minhas assinaturas</h2>
              <button type="button" className="button button-secondary" onClick={() => setSettingsOpen(true)}>
                <Icon name="sliders" />Editar serviços
              </button>
              {chosen.length ? (
                <ul className="service-chips">
                  {chosen.map((service) => (
                    <li className="service-chip" key={service.id}>
                      {service.mark && <span className="service-mark" style={{ color: service.color }} aria-hidden="true">{service.mark}</span>}
                      {service.name}
                    </li>
                  ))}
                </ul>
              ) : <p className="muted">Nenhum serviço escolhido.</p>}
            </section>
            <div role="search" className="search">
              <Icon name="search" />
              <input ref={search} type="search" value={query}
                onChange={(event) => { setQuery(event.target.value); setMoreError(false); }}
                maxLength={120} placeholder="Buscar um filme" aria-label="Buscar um filme"
                autoComplete="off" spellCheck={false} />
              {query && (
                <button type="button" className="search-clear" aria-label="Limpar busca"
                  onClick={() => { setQuery(""); setMoreError(false); search.current?.focus(); }}><Icon name="close" /></button>
              )}
            </div>
            <div className="tabs" role="group" aria-label="Tipo de catálogo">
              {views.map(({ id, name }) => (
                <button key={id} type="button" aria-pressed={view === id} onClick={() => changeView(id)}>{name}</button>
              ))}
            </div>
            <p role="status" className={loading && keyword ? "search-status" : "sr-only"}>
              {loading ? "Consultando os serviços selecionados…" : keyword ? [
                showSubscriptions ? filmsToWatch.length + " por assinatura" : "",
                view !== "subscription" ? openFilms.length + " grátis no app" : "",
              ].filter(Boolean).join(" · ") : ""}
            </p>
            {showSubscriptions && (
              <section className="film-section" aria-labelledby="subscription-heading">
                <div className="section-heading">
                  <h2 id="subscription-heading">Das suas assinaturas</h2>
                </div>
                {selected.length > 0 && sample && (
                  <p className="catalog-note">{status === "offline"
                    ? "A consulta às assinaturas está indisponível. Confira a seleção inicial."
                    : "Seleção inicial. A disponibilidade em tempo real depende da conexão com o catálogo."}</p>
                )}
                {filmsToWatch.length ? (
                  <div className="film-grid">{filmsToWatch.map((film) => <FilmCard key={film.id} film={film} options={options} open={play} />)}</div>
                ) : loading || !ready ? (
                  <div className="film-grid" aria-hidden="true">{Array.from({ length: loadingCards }, (_, item) => <span key={item} className="skeleton" />)}</div>
                ) : (
                  <p className="empty">{!selected.length ? "Escolha seus serviços em Minhas assinaturas." : keyword
                    ? "Nenhum filme encontrado nas suas assinaturas."
                    : "Nenhum filme disponível para as assinaturas selecionadas."}</p>
                )}
                {current?.nextCursor && current.status === "live" && (
                  <button className="button button-secondary more-button" type="button" onClick={loadMore} disabled={moreLoading}>
                    {moreLoading ? "Buscando…" : "Carregar mais filmes"}
                  </button>
                )}
                {moreError && <p className="catalog-note" role="alert">Falha ao carregar mais filmes. Tente novamente.</p>}
              </section>
            )}
            {view !== "subscription" && (
              <section className="film-section" aria-labelledby="free-heading">
                <div className="section-heading">
                  <h2 id="free-heading">Clássicos grátis no app</h2>
                </div>
                {openFilms.length ? (
                  <div className="film-grid">{openFilms.map((film) => <FilmCard key={film.id} film={film} options={options} open={play} />)}</div>
                ) : <p className="empty">Nenhum filme gratuito encontrado para essa busca.</p>}
              </section>
            )}
          </section>
        </main>
      </div>

      {settingsOpen && (
        <Modal name="Minhas assinaturas" onClose={() => setSettingsOpen(false)}>
          <h2>Minhas assinaturas</h2>
          <p className="muted">Selecione os serviços que você assina no Brasil.</p>
          <div className="service-options">
            {options.map((service) => (
              <label className="service-option" key={service.id}>
                <span>{service.name}</span>
                <input type="checkbox" checked={selected.includes(service.id)} onChange={() => toggleService(service.id)} />
              </label>
            ))}
          </div>
          <button type="button" className="button button-primary" onClick={() => setSettingsOpen(false)}>Concluir</button>
        </Modal>
      )}

      {active && (
        <Modal name={active.title} onClose={() => setActive(undefined)}>
          <h2>{active.title}</h2>
          <p className="film-meta">{[active.year, active.genre, active.runtime && active.runtime + " min"].filter(Boolean).join(" · ")}</p>
          {active.video ? (
            <>
              <video controls playsInline autoPlay preload="metadata" src={active.video.url}
                poster={active.image} onError={() => setVideoError(true)} aria-label={"Filme " + active.title} />
              {videoError && (
                <p role="alert" className="catalog-note">O vídeo não abriu neste navegador.{" "}
                  <a href={active.video.source} target="_blank" rel="noopener noreferrer">Abrir a cópia na fonte</a>
                </p>
              )}
            </>
          ) : (
            <div className="watch-options">
              {active.offers.map((offer) => (
                <a className="button button-primary" href={offer.url} key={offer.service} target="_blank" rel="noopener noreferrer">
                  Assistir em {options.find((option) => option.id === offer.service)?.name ?? offer.service}
                </a>
              ))}
            </div>
          )}
          {active.description && <p className="muted">{active.description}</p>}
        </Modal>
      )}
    </>
  );
}

