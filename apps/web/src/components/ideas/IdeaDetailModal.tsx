import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Comment, Idea } from "../../types/api";
import { createComment, getIdea, listComments } from "../../services/ideas";
import { getApiErrorMessage } from "../../services/api";
import { formatDate, formatRelativeDate, getInitials, pluralize } from "../../utils/format";
import { Button } from "../ui/Button";
import { Tag } from "../ui/Tag";
import { Spinner } from "../ui/Feedback";

interface Props {
  idea: Idea;
  liked: boolean;
  likePending: boolean;
  onClose: () => void;
  onToggleLike: () => void;
  onIdeaUpdated: (idea: Idea) => void;
}

const COMMENT_LIMIT = 20;
const AUTHOR_MAX = 80;
const CONTENT_MAX = 1000;

export function IdeaDetailModal({ idea, liked, likePending, onClose, onToggleLike, onIdeaUpdated }: Props) {
  const id = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const [detail, setDetail] = useState<Idea>(idea);
  const [detailLoading, setDetailLoading] = useState(false);

  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsTotal, setCommentsTotal] = useState(0);
  const [commentsOffset, setCommentsOffset] = useState(0);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsLoadingMore, setCommentsLoadingMore] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);

  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [commentNotice, setCommentNotice] = useState<string | null>(null);
  const [touched, setTouched] = useState<{ author?: boolean; content?: boolean }>({});

  // Sync when idea prop changes (like count updates)
  useEffect(() => { setDetail(idea); }, [idea]);

  // Load fresh detail + comments
  useEffect(() => {
    let cancelled = false;
    setDetailLoading(true);
    getIdea(idea._id)
      .then((fresh) => { if (!cancelled) { setDetail(fresh); onIdeaUpdated(fresh); } })
      .catch(() => { /* keep local data */ })
      .finally(() => { if (!cancelled) setDetailLoading(false); });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idea._id]);

  useEffect(() => {
    let cancelled = false;
    setCommentsLoading(true);
    setCommentsError(null);
    listComments(idea._id, { limit: COMMENT_LIMIT, offset: 0 })
      .then((data) => {
        if (cancelled) return;
        setComments(data.items);
        setCommentsTotal(data.total);
        setCommentsOffset(data.offset);
      })
      .catch((err) => { if (!cancelled) setCommentsError(getApiErrorMessage(err)); })
      .finally(() => { if (!cancelled) setCommentsLoading(false); });
    return () => { cancelled = true; };
  }, [idea._id]);

  // Body scroll lock + focus + escape
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.classList.add("modal-open");
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") trapFocus(e, dialogRef.current);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const loadMoreComments = async () => {
    setCommentsLoadingMore(true);
    try {
      const nextOffset = commentsOffset + COMMENT_LIMIT;
      const data = await listComments(idea._id, { limit: COMMENT_LIMIT, offset: nextOffset });
      setComments((prev) => {
        const seen = new Set(prev.map((c) => c._id));
        return [...prev, ...data.items.filter((c) => !seen.has(c._id))];
      });
      setCommentsTotal(data.total);
      setCommentsOffset(data.offset);
    } catch (err) {
      setCommentsError(getApiErrorMessage(err));
    } finally {
      setCommentsLoadingMore(false);
    }
  };

  const authorError = touched.author ? validateAuthor(author) : undefined;
  const contentError = touched.content ? validateContent(content) : undefined;
  const canSubmit = !submitting && !validateAuthor(author) && !validateContent(content);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ author: true, content: true });
    const aErr = validateAuthor(author);
    const cErr = validateContent(content);
    if (aErr || cErr) { setSubmitError("Revise os campos do comentário."); return; }
    setSubmitting(true);
    setSubmitError(null);
    setCommentNotice(null);
    try {
      const created = await createComment(idea._id, { author: author.trim(), content: content.trim() });
      setComments((prev) => [...prev, created]);
      setCommentsTotal((prev) => prev + 1);
      setContent("");
      setTouched((t) => ({ ...t, content: false }));
      setCommentNotice("Comentário publicado.");
      window.setTimeout(() => setCommentNotice(null), 4000);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const hasMoreComments = comments.length < commentsTotal;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-panel" ref={dialogRef}>
        <div className="modal-header">
          <p className="modal-header-label">Ideia</p>
          <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          </button>
        </div>

        <div className="modal-body">
          <article className="idea-detail">
            <div className="idea-detail-meta">
              <span className="idea-detail-date">{formatDate(detail.createdAt)}</span>
              {detail.createdAt !== detail.updatedAt ? <span className="idea-detail-updated">atualizada {formatRelativeDate(detail.updatedAt)}</span> : null}
            </div>

            <h2 id={`${id}-title`} className="idea-detail-title">{detail.title}</h2>

            <div className="idea-detail-author-row">
              <span className="author-avatar author-avatar-lg" aria-hidden="true">{getInitials(detail.author)}</span>
              <div>
                <p className="idea-detail-author-name">{detail.author}</p>
                <p className="idea-detail-author-label">Autor da ideia</p>
              </div>
            </div>

            <p className="idea-detail-description">{detail.description}</p>

            {detail.tags.length > 0 ? (
              <div className="idea-detail-tags" aria-label="Tags">
                {detail.tags.map((tag) => <Tag key={tag.toLocaleLowerCase("pt-BR")} label={tag} asButton={false} tone="neutral" />)}
              </div>
            ) : null}

            <div className="idea-detail-actions">
              <button
                type="button"
                className={`like-button like-button-lg ${liked ? "is-liked" : ""}`}
                onClick={onToggleLike}
                aria-pressed={liked}
                disabled={likePending}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 21s-7.5-4.7-9.6-9.7A5.7 5.7 0 0 1 12 6.8a5.7 5.7 0 0 1 9.6 4.5c-2.1 5-9.6 9.7-9.6 9.7Z" stroke="currentColor" strokeWidth="1.6" fill={liked ? "currentColor" : "none"}/>
                </svg>
                <span>{liked ? "Curtida" : "Curtir"}</span>
                <span className="like-count">{detail.likesCount}</span>
              </button>
              <span className="idea-detail-stat">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 18.5 3.5 20l.8-4A7.5 7.5 0 1 1 7 18.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>
                {pluralize(commentsTotal, "comentário", "comentários")}
              </span>
              {detailLoading ? <span className="idea-detail-sync">Atualizando...</span> : null}
            </div>
          </article>

          <section className="comments-section" aria-labelledby={`${id}-comments-title`}>
            <div className="comments-head">
              <h3 id={`${id}-comments-title`} className="comments-title">Comentários</h3>
              <span className="comments-count">{commentsTotal}</span>
            </div>

            {commentsLoading ? (
              <div className="comments-loading"><Spinner label="Carregando comentários..." /></div>
            ) : commentsError && comments.length === 0 ? (
              <div className="comments-error" role="alert">
                <p>{commentsError}</p>
                <Button type="button" variant="secondary" size="sm" onClick={() => {
                  setCommentsLoading(true); setCommentsError(null);
                  listComments(idea._id, { limit: COMMENT_LIMIT, offset: 0 })
                    .then((data) => { setComments(data.items); setCommentsTotal(data.total); setCommentsOffset(data.offset); })
                    .catch((err) => setCommentsError(getApiErrorMessage(err)))
                    .finally(() => setCommentsLoading(false));
                }}>Tentar novamente</Button>
              </div>
            ) : comments.length === 0 ? (
              <p className="comments-empty">Ainda não há comentários. Seja a primeira pessoa a participar.</p>
            ) : (
              <ul className="comments-list">
                {comments.map((comment) => (
                  <li key={comment._id} className="comment-item">
                    <div className="comment-avatar" aria-hidden="true">{getInitials(comment.author)}</div>
                    <div className="comment-body">
                      <div className="comment-meta">
                        <span className="comment-author">{comment.author}</span>
                        <span className="comment-date" title={new Date(comment.createdAt).toLocaleString("pt-BR")}>{formatRelativeDate(comment.createdAt)}</span>
                      </div>
                      <p className="comment-content">{comment.content}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {hasMoreComments && !commentsLoading ? (
              <div className="comments-more">
                <Button type="button" variant="ghost" size="sm" onClick={() => void loadMoreComments()} loading={commentsLoadingMore}>
                  Carregar mais comentários
                </Button>
              </div>
            ) : null}

            <form className="comment-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
              <p className="comment-form-title">Adicionar um comentário</p>
              <div className="field">
                <div className="field-label-row">
                  <label className="field-label" htmlFor={`${id}-comment-author`}>Seu nome <span className="field-required">*</span></label>
                  <span className={`field-counter ${author.length > AUTHOR_MAX ? "is-over" : ""}`}>{author.length}/{AUTHOR_MAX}</span>
                </div>
                <input
                  id={`${id}-comment-author`}
                  className={`field-input ${authorError ? "has-error" : ""}`}
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, author: true }))}
                  placeholder="Como você quer aparecer"
                  maxLength={AUTHOR_MAX + 20}
                  autoComplete="name"
                  required
                />
                {authorError ? <p className="field-error">{authorError}</p> : null}
              </div>
              <div className="field">
                <div className="field-label-row">
                  <label className="field-label" htmlFor={`${id}-comment-content`}>Comentário <span className="field-required">*</span></label>
                  <span className={`field-counter ${content.length > CONTENT_MAX ? "is-over" : ""}`}>{content.length}/{CONTENT_MAX}</span>
                </div>
                <textarea
                  id={`${id}-comment-content`}
                  className={`field-input field-textarea field-textarea-compact ${contentError ? "has-error" : ""}`}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, content: true }))}
                  placeholder="Contribua com contexto, uma pergunta ou um ponto de vista."
                  rows={4}
                  maxLength={CONTENT_MAX + 50}
                  required
                />
                {contentError ? <p className="field-error">{contentError}</p> : null}
              </div>
              {submitError ? <p className="form-feedback form-feedback-error" role="alert">{submitError}</p> : null}
              {commentNotice ? <p className="form-feedback form-feedback-success" role="status">{commentNotice}</p> : null}
              <div className="comment-form-actions">
                <Button type="submit" loading={submitting} disabled={!canSubmit}>Publicar comentário</Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

function validateAuthor(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Informe seu nome.";
  if (v.length > AUTHOR_MAX) return `O nome deve ter no máximo ${AUTHOR_MAX} caracteres.`;
  return undefined;
}
function validateContent(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Escreva um comentário.";
  if (v.length > CONTENT_MAX) return `O comentário deve ter no máximo ${CONTENT_MAX} caracteres.`;
  return undefined;
}

function trapFocus(e: KeyboardEvent, container: HTMLElement | null) {
  if (!container) return;
  const focusable = container.querySelectorAll<HTMLElement>(
    'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])',
  );
  const items = Array.from(focusable).filter((el) => !el.hasAttribute("disabled"));
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement as HTMLElement | null;
  if (e.shiftKey) {
    if (active === first || !container.contains(active)) { e.preventDefault(); last.focus(); }
  } else {
    if (active === last) { e.preventDefault(); first.focus(); }
  }
}
