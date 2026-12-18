import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { Hero } from "./components/ideas/Hero";
import { IdeaComposer } from "./components/ideas/IdeaComposer";
import { IdeaFilters } from "./components/ideas/IdeaFilters";
import { IdeaGrid } from "./components/ideas/IdeaGrid";
import { IdeaDetailModal } from "./components/ideas/IdeaDetailModal";
import { createIdea, likeIdea, listIdeas, unlikeIdea } from "./services/ideas";
import { getApiErrorMessage } from "./services/api";
import { getLikedIdeaIds, setIdeaLiked } from "./services/likeState";
import type { CreateIdeaPayload, Idea, IdeaSort } from "./types/api";

const PAGE_SIZE = 12;

type LoadState = "idle" | "loading" | "ready" | "error";

export function App() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [loadingMore, setLoadingMore] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [sort, setSort] = useState<IdeaSort>("newest");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [likedIds, setLikedIds] = useState<Set<string>>(() => getLikedIdeaIds());
  const [pendingLikeIds, setPendingLikeIds] = useState<Set<string>>(new Set());

  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerNotice, setComposerNotice] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const composerRef = useRef<HTMLElement | null>(null);
  const requestIdRef = useRef(0);

  const selectedIdea = useMemo(
    () => ideas.find((idea) => idea._id === selectedIdeaId) ?? null,
    [ideas, selectedIdeaId],
  );

  const availableTags = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    for (const idea of ideas) {
      for (const tag of idea.tags) {
        const key = tag.normalize("NFC").toLocaleLowerCase("pt-BR");
        const existing = counts.get(key);
        if (existing) existing.count += 1;
        else counts.set(key, { label: tag, count: 1 });
      }
    }
    return [...counts.values()]
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "pt-BR"))
      .slice(0, 12)
      .map((entry) => entry.label);
  }, [ideas]);

  const visibleIdeas = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("pt-BR");
    if (!q) return ideas;
    return ideas.filter((idea) => {
      const hay = `${idea.title} ${idea.description} ${idea.author} ${idea.tags.join(" ")}`.toLocaleLowerCase("pt-BR");
      return hay.includes(q);
    });
  }, [ideas, search]);

  const loadIdeas = useCallback(async (opts?: { reset?: boolean; nextOffset?: number }) => {
    const reset = opts?.reset ?? false;
    const nextOffset = opts?.nextOffset ?? 0;
    const requestId = ++requestIdRef.current;
    if (reset) {
      setLoadState("loading");
      setListError(null);
    } else {
      setLoadingMore(true);
    }
    try {
      const data = await listIdeas({
        limit: PAGE_SIZE,
        offset: nextOffset,
        sort,
        tag: activeTag ?? undefined,
      });
      if (requestId !== requestIdRef.current) return;
      setIdeas((prev) => (reset ? data.items : mergeIdeas(prev, data.items)));
      setTotal(data.total);
      setOffset(data.offset);
      setHasMore(data.offset + data.items.length < data.total);
      setLoadState("ready");
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setListError(getApiErrorMessage(error));
      setLoadState((prev) => (prev === "ready" && !reset ? "ready" : "error"));
    } finally {
      if (requestId === requestIdRef.current) setLoadingMore(false);
    }
  }, [activeTag, sort]);

  useEffect(() => {
    void loadIdeas({ reset: true, nextOffset: 0 });
  }, [loadIdeas]);

  const handleCreateIdea = async (payload: CreateIdeaPayload) => {
    setPublishing(true);
    setPublishError(null);
    setComposerNotice(null);
    try {
      const created = await createIdea(payload);
      setComposerNotice("Ideia publicada. Ela já está no mural.");
      setComposerOpen(false);
      // If a tag filter is active and the new idea doesn't match it, keep the list coherent.
      const matchesTag = !activeTag || created.tags.some((t) => t.toLocaleLowerCase("pt-BR") === activeTag.toLocaleLowerCase("pt-BR"));
      if (sort === "newest" && matchesTag && !search.trim()) {
        setIdeas((prev) => [created, ...prev.filter((i) => i._id !== created._id)]);
        setTotal((prev) => prev + 1);
      } else {
        await loadIdeas({ reset: true, nextOffset: 0 });
      }
      window.setTimeout(() => setComposerNotice(null), 5000);
    } catch (error) {
      setPublishError(getApiErrorMessage(error));
    } finally {
      setPublishing(false);
    }
  };

  const handleToggleLike = async (ideaId: string) => {
    if (pendingLikeIds.has(ideaId)) return;
    const currentlyLiked = likedIds.has(ideaId);
    setPendingLikeIds((prev) => new Set(prev).add(ideaId));
    // Optimistic count update
    setIdeas((prev) => prev.map((idea) => {
      if (idea._id !== ideaId) return idea;
      const delta = currentlyLiked ? -1 : 1;
      return { ...idea, likesCount: Math.max(0, idea.likesCount + delta) };
    }));
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(ideaId); else next.add(ideaId);
      return next;
    });
    try {
      const result = currentlyLiked ? await unlikeIdea(ideaId) : await likeIdea(ideaId);
      setIdeaLiked(ideaId, result.liked);
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (result.liked) next.add(ideaId); else next.delete(ideaId);
        return next;
      });
      setIdeas((prev) => prev.map((idea) => idea._id === ideaId ? { ...idea, likesCount: result.likesCount } : idea));
    } catch (error) {
      // rollback
      setIdeaLiked(ideaId, currentlyLiked);
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (currentlyLiked) next.add(ideaId); else next.delete(ideaId);
        return next;
      });
      setIdeas((prev) => prev.map((idea) => {
        if (idea._id !== ideaId) return idea;
        const delta = currentlyLiked ? 1 : -1;
        return { ...idea, likesCount: Math.max(0, idea.likesCount + delta) };
      }));
      setListError(getApiErrorMessage(error));
      window.setTimeout(() => setListError(null), 4000);
    } finally {
      setPendingLikeIds((prev) => {
        const next = new Set(prev);
        next.delete(ideaId);
        return next;
      });
    }
  };

  const handleOpenComposer = () => {
    setComposerOpen(true);
    setPublishError(null);
    window.setTimeout(() => {
      composerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const handleOpenIdea = (idea: Idea) => setSelectedIdeaId(idea._id);
  const handleCloseIdea = () => setSelectedIdeaId(null);
  const handleIdeaUpdated = (updated: Idea) => {
    setIdeas((prev) => prev.map((idea) => (idea._id === updated._id ? { ...idea, ...updated } : idea)));
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg" id="top">
      <Header onNewIdea={handleOpenComposer} ideaCount={total} />
      <main>
        <Hero onNewIdea={handleOpenComposer} onExplore={() => document.getElementById("mural")?.scrollIntoView({ behavior: "smooth" })} ideaCount={total} />

        <section className="pt-11" ref={composerRef} id="publicar" aria-labelledby="composer-heading">
          <div className="container">
            <div className="mb-6 flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-8">
              <div>
                <p className="section-label">Publicar</p>
                <h2 id="composer-heading" className="mt-[14px] mb-[10px] max-w-[720px] font-display text-[clamp(26px,3.2vw,36px)] leading-[1.15] tracking-[-0.02em] font-bold text-ink">Coloque sua ideia no mural.</h2>
                <p className="max-w-[640px] text-[16px] leading-[1.75] text-muted">Dê um título claro, explique a proposta e, se quiser, use tags para ajudar outras pessoas a encontrarem.</p>
              </div>
              <div className="md:pt-7 shrink-0">
                {!composerOpen ? (
                  <button type="button" className="btn btn-secondary" onClick={() => { setComposerOpen(true); setPublishError(null); }}>
                    Abrir formulário
                  </button>
                ) : null}
              </div>
            </div>
            {composerNotice ? <p className="mb-4 rounded-[6px] border border-[#D5E8DE] bg-[#EDF6F1] px-4 py-[14px] text-[14px] leading-[1.6] text-[#2E6B52]" role="status">{composerNotice}</p> : null}
            <IdeaComposer
              open={composerOpen}
              onOpen={() => { setComposerOpen(true); setPublishError(null); }}
              onClose={() => { setComposerOpen(false); setPublishError(null); }}
              onSubmit={handleCreateIdea}
              submitting={publishing}
              error={publishError}
            />
          </div>
        </section>

        <section className="pt-[52px] pb-10" id="mural" aria-labelledby="mural-heading">
          <div className="container">
            <div className="mb-6 flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-8">
              <div>
                <p className="section-label">Mural</p>
                <h2 id="mural-heading" className="mt-[14px] mb-[10px] max-w-[720px] font-display text-[clamp(26px,3.2vw,36px)] leading-[1.15] tracking-[-0.02em] font-bold text-ink">Ideias que já estão no quadro.</h2>
                <p className="max-w-[640px] text-[16px] leading-[1.75] text-muted">Explore as publicações, filtre por tag e abra uma ideia para ler e comentar.</p>
              </div>
              <p className="flex items-baseline gap-[10px] md:pt-[34px] shrink-0" aria-live="polite">
                <span className="font-display text-[32px] font-bold leading-none tracking-[-0.02em] text-ink tabular-nums">{total}</span>
                <span className="text-[14px] text-muted">{total === 1 ? "ideia publicada" : "ideias publicadas"}</span>
              </p>
            </div>

            <IdeaFilters
              search={search}
              onSearchChange={setSearch}
              sort={sort}
              onSortChange={(value) => setSort(value)}
              tags={availableTags}
              activeTag={activeTag}
              onTagSelect={(tag) => setActiveTag((current) => current === tag ? null : tag)}
              onClearTag={() => setActiveTag(null)}
            />

            {listError && loadState !== "error" ? (
              <p className="mt-2 rounded-[6px] border border-[#F0DADA] bg-[#FBF1F1] px-4 py-[14px] text-[14px] leading-[1.6] text-[#A93F3F]" role="alert">{listError}</p>
            ) : null}

            <IdeaGrid
              ideas={visibleIdeas}
              loadState={loadState}
              error={listError}
              search={search}
              activeTag={activeTag}
              likedIds={likedIds}
              pendingLikeIds={pendingLikeIds}
              onLike={handleToggleLike}
              onOpen={handleOpenIdea}
              onRetry={() => void loadIdeas({ reset: true, nextOffset: 0 })}
              hasMore={hasMore}
              loadingMore={loadingMore}
              onLoadMore={() => void loadIdeas({ reset: false, nextOffset: offset + PAGE_SIZE })}
            />
          </div>
        </section>

        <section className="border-t border-border bg-[#F3F2EE] py-11 md:py-14" id="sobre" aria-labelledby="about-heading">
          <div className="container grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-14 items-start">
            <div className="">
              <p className="section-label">Sobre</p>
              <h2 id="about-heading" className="mt-[14px] mb-[10px] max-w-[720px] font-display text-[clamp(26px,3.2vw,36px)] leading-[1.15] tracking-[-0.02em] font-bold text-ink">Um lugar público para ideias ganharem visibilidade.</h2>
              <p className="mt-[6px] max-w-[560px] text-[16px] leading-[1.75] text-muted">
                O IDEIA reúne sugestões em um mural simples de consultar. Cada publicação pode receber apoio e comentários,
                ajudando times e pessoas a descobrir o que vale aprofundar.
              </p>
            </div>
            <div className="flex flex-col md:pt-7">
              <div className="flex gap-4 border-t border-[#DDDBD5] py-[18px] first:border-t-0 first:pt-0">
                <span className="mt-[6px] h-[10px] w-[10px] shrink-0 rounded-[2px] border border-[rgba(37,38,41,0.06)]" aria-hidden="true" style={{ background: "var(--note-coral)" }} />
                <div>
                  <p className="mb-1 text-[15px] font-semibold text-text">Publique sem cadastro</p>
                  <p className="text-[14px] leading-[1.7] text-muted">Basta informar seu nome, descrever a ideia e compartilhar.</p>
                </div>
              </div>
              <div className="flex gap-4 border-t border-[#DDDBD5] py-[18px] first:border-t-0 first:pt-0">
                <span className="mt-[6px] h-[10px] w-[10px] shrink-0 rounded-[2px] border border-[rgba(37,38,41,0.06)]" aria-hidden="true" style={{ background: "var(--note-yellow)" }} />
                <div>
                  <p className="mb-1 text-[15px] font-semibold text-text">Organize com tags</p>
                  <p className="text-[14px] leading-[1.7] text-muted">As tags ajudam a agrupar temas e facilitar a busca.</p>
                </div>
              </div>
              <div className="flex gap-4 border-t border-[#DDDBD5] py-[18px] first:border-t-0 first:pt-0">
                <span className="mt-[6px] h-[10px] w-[10px] shrink-0 rounded-[2px] border border-[rgba(37,38,41,0.06)]" aria-hidden="true" style={{ background: "var(--note-green)" }} />
                <div>
                  <p className="mb-1 text-[15px] font-semibold text-text">Converse no contexto</p>
                  <p className="text-[14px] leading-[1.7] text-muted">Comentários mantêm a discussão junto da própria ideia.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {selectedIdea ? (
        <IdeaDetailModal
          idea={selectedIdea}
          liked={likedIds.has(selectedIdea._id)}
          likePending={pendingLikeIds.has(selectedIdea._id)}
          onClose={handleCloseIdea}
          onToggleLike={() => void handleToggleLike(selectedIdea._id)}
          onIdeaUpdated={handleIdeaUpdated}
        />
      ) : null}
    </div>
  );
}

function mergeIdeas(existing: Idea[], incoming: Idea[]): Idea[] {
  const seen = new Set(existing.map((idea) => idea._id));
  const merged = [...existing];
  for (const idea of incoming) {
    if (seen.has(idea._id)) continue;
    seen.add(idea._id);
    merged.push(idea);
  }
  return merged;
}
