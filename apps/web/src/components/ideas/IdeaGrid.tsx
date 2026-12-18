import type { Idea } from "../../types/api";
import { Button } from "../ui/Button";
import { EmptyState, Spinner } from "../ui/Feedback";
import { IdeaCard } from "./IdeaCard";

interface Props {
  ideas: Idea[];
  loadState: "idle" | "loading" | "ready" | "error";
  error: string | null;
  search: string;
  activeTag: string | null;
  likedIds: Set<string>;
  pendingLikeIds: Set<string>;
  onLike: (ideaId: string) => void;
  onOpen: (idea: Idea) => void;
  onRetry: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

export function IdeaGrid({
  ideas,
  loadState,
  error,
  search,
  activeTag,
  likedIds,
  pendingLikeIds,
  onLike,
  onOpen,
  onRetry,
  hasMore,
  loadingMore,
  onLoadMore,
}: Props) {
  if (loadState === "loading" || loadState === "idle") {
    return (
      <div className="mural-state">
        <Spinner label="Carregando ideias..." />
        <div className="skeleton-grid" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={`skeleton-card skeleton-${["coral", "yellow", "green", "blue"][i % 4]}`}>
              <div className="skeleton-line skeleton-line-sm" />
              <div className="skeleton-line skeleton-line-title" />
              <div className="skeleton-line" />
              <div className="skeleton-line skeleton-line-short" />
              <div className="skeleton-footer">
                <div className="skeleton-avatar" />
                <div className="skeleton-line skeleton-line-name" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loadState === "error") {
    return (
      <div className="mural-state">
        <div className="error-panel" role="alert">
          <p className="error-panel-title">Não foi possível carregar o mural</p>
          <p className="error-panel-message">{error || "Verifique sua conexão e tente novamente."}</p>
          <Button type="button" variant="secondary" onClick={onRetry}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  if (ideas.length === 0) {
    const hasFilters = Boolean(search.trim() || activeTag);
    return (
      <div className="mural-state">
        <EmptyState
          title={hasFilters ? "Nenhuma ideia encontrada" : "O mural ainda está vazio"}
          description={
            hasFilters
              ? "Tente outro termo ou limpe os filtros para ver mais ideias."
              : "Seja a primeira pessoa a publicar uma ideia e começar a conversa."
          }
        />
      </div>
    );
  }

  return (
    <div className="mural-content">
      <div className="ideas-grid">
        {ideas.map((idea, index) => (
          <IdeaCard
            key={idea._id}
            idea={idea}
            colorIndex={index}
            liked={likedIds.has(idea._id)}
            likePending={pendingLikeIds.has(idea._id)}
            onLike={() => onLike(idea._id)}
            onOpen={() => onOpen(idea)}
          />
        ))}
      </div>
      {hasMore ? (
        <div className="mural-more">
          <Button type="button" variant="secondary" onClick={onLoadMore} loading={loadingMore}>
            Carregar mais ideias
          </Button>
        </div>
      ) : null}
    </div>
  );
}
