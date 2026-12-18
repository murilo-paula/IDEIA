import type { Idea } from "../../types/api";
import { formatRelativeDate, getInitials } from "../../utils/format";
import { Tag } from "../ui/Tag";

interface Props {
  idea: Idea;
  colorIndex: number;
  liked: boolean;
  likePending: boolean;
  onLike: () => void;
  onOpen: () => void;
}

const NOTE_TONES = ["note-coral", "note-yellow", "note-green", "note-blue"] as const;

export function IdeaCard({ idea, colorIndex, liked, likePending, onLike, onOpen }: Props) {
  const tone = NOTE_TONES[colorIndex % NOTE_TONES.length];
  const description = idea.description.length > 180 ? `${idea.description.slice(0, 177).trimEnd()}...` : idea.description;

  return (
    <article className={`idea-card ${tone}`} onClick={onOpen} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }} tabIndex={0} role="button" aria-label={`Abrir ideia: ${idea.title}`}>
      <div className="idea-card-top">
        <p className="idea-card-date" title={new Date(idea.createdAt).toLocaleString("pt-BR")}>
          {formatRelativeDate(idea.createdAt)}
        </p>
        <button
          type="button"
          className={`like-button ${liked ? "is-liked" : ""}`}
          onClick={(e) => { e.stopPropagation(); onLike(); }}
          aria-pressed={liked}
          aria-label={liked ? `Remover curtida de ${idea.title}` : `Curtir ${idea.title}`}
          disabled={likePending}
          title={liked ? "Remover curtida" : "Curtir"}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 21s-7.5-4.7-9.6-9.7A5.7 5.7 0 0 1 12 6.8a5.7 5.7 0 0 1 9.6 4.5c-2.1 5-9.6 9.7-9.6 9.7Z" stroke="currentColor" strokeWidth="1.6" fill={liked ? "currentColor" : "none"}/>
          </svg>
          <span className="like-count">{idea.likesCount}</span>
        </button>
      </div>

      <h3 className="idea-card-title">{idea.title}</h3>
      <p className="idea-card-description">{description}</p>

      {idea.tags.length > 0 ? (
        <div className="idea-card-tags" aria-label="Tags">
          {idea.tags.slice(0, 3).map((tag) => (
            <Tag key={tag.toLocaleLowerCase("pt-BR")} label={tag} asButton={false} tone="neutral" className="tag-static" />
          ))}
          {idea.tags.length > 3 ? <span className="idea-card-tags-more">+{idea.tags.length - 3}</span> : null}
        </div>
      ) : <div className="idea-card-tags-spacer" />}

      <div className="idea-card-footer">
        <div className="idea-card-author">
          <span className="author-avatar" aria-hidden="true">{getInitials(idea.author)}</span>
          <span className="author-name">{idea.author}</span>
        </div>
        <span className="idea-card-open">
          <span className="idea-card-open-label">Ver ideia</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
        </span>
      </div>
    </article>
  );
}
