import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import type { CreateIdeaPayload } from "../../types/api";
import { parseTagsInput } from "../../utils/format";
import { Button } from "../ui/Button";
import { Tag } from "../ui/Tag";

interface Props {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onSubmit: (payload: CreateIdeaPayload) => Promise<void>;
  submitting: boolean;
  error: string | null;
}

interface FieldErrors {
  title?: string;
  description?: string;
  author?: string;
  tags?: string;
}

const TITLE_MAX = 120;
const DESCRIPTION_MAX = 3000;
const AUTHOR_MAX = 80;

export function IdeaComposer({ open, onOpen, onClose, onSubmit, submitting, error }: Props) {
  const id = useId();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [author, setAuthor] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [localError, setLocalError] = useState<string | null>(null);

  const tags = useMemo(() => parseTagsInput(tagsInput), [tagsInput]);

  const errors = useMemo(() => validate({ title, description, author, tagsInput }), [title, description, author, tagsInput]);
  const visibleErrors: FieldErrors = {
    title: touched.title ? errors.title : undefined,
    description: touched.description ? errors.description : undefined,
    author: touched.author ? errors.author : undefined,
    tags: touched.tags ? errors.tags : undefined,
  };

  const canSubmit = !submitting && !errors.title && !errors.description && !errors.author && !errors.tags;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, description: true, author: true, tags: true });
    const nextErrors = validate({ title, description, author, tagsInput });
    if (nextErrors.title || nextErrors.description || nextErrors.author || nextErrors.tags) {
      setLocalError("Revise os campos destacados antes de publicar.");
      return;
    }
    setLocalError(null);
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      author: author.trim(),
      tags,
    });
  };

  const closeAndResetIfClean = () => {
    if (!submitting) {
      setTitle("");
      setDescription("");
      setAuthor("");
      setTagsInput("");
      setTouched({});
      setLocalError(null);
      onClose();
    }
  };

  const wasOpenRef = useRef(open);
  useEffect(() => {
    if (wasOpenRef.current && !open && !error) {
      setTitle("");
      setDescription("");
      setAuthor("");
      setTagsInput("");
      setTouched({});
      setLocalError(null);
    }
    wasOpenRef.current = open;
  }, [open, error]);

  return (
    <div className={`composer ${open ? "is-open" : "is-collapsed"}`}>
      {!open ? (
        <div className="composer-collapsed">
          <div className="composer-collapsed-copy">
            <p className="composer-collapsed-title">Tem uma sugestão?</p>
            <p className="composer-collapsed-text">Publique em poucos segundos. O mural é público e não pede cadastro.</p>
          </div>
          <Button type="button" onClick={onOpen} icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>}>
            Nova ideia
          </Button>
        </div>
      ) : (
        <form className="composer-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="composer-form-head">
            <div>
              <p className="composer-form-title">Nova ideia</p>
              <p className="composer-form-subtitle">Os campos marcados com * são obrigatórios.</p>
            </div>
            <button type="button" className="composer-close" onClick={closeAndResetIfClean} aria-label="Fechar formulário" disabled={submitting}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            </button>
          </div>

          <div className="form-grid">
            <div className="field">
              <div className="field-label-row">
                <label className="field-label" htmlFor={`${id}-title`}>Título <span className="field-required">*</span></label>
                <span className={`field-counter ${title.length > TITLE_MAX ? "is-over" : ""}`}>{title.length}/{TITLE_MAX}</span>
              </div>
              <input
                id={`${id}-title`}
                className={`field-input ${visibleErrors.title ? "has-error" : ""}`}
                type="text"
                name="title"
                placeholder="Ex.: Criar um canal para sugestões de melhoria"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, title: true }))}
                maxLength={TITLE_MAX + 20}
                autoComplete="off"
                required
              />
              {visibleErrors.title ? <p className="field-error">{visibleErrors.title}</p> : null}
            </div>

            <div className="field">
              <div className="field-label-row">
                <label className="field-label" htmlFor={`${id}-author`}>Seu nome <span className="field-required">*</span></label>
                <span className={`field-counter ${author.length > AUTHOR_MAX ? "is-over" : ""}`}>{author.length}/{AUTHOR_MAX}</span>
              </div>
              <input
                id={`${id}-author`}
                className={`field-input ${visibleErrors.author ? "has-error" : ""}`}
                type="text"
                name="author"
                placeholder="Como você quer aparecer"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, author: true }))}
                maxLength={AUTHOR_MAX + 20}
                autoComplete="name"
                required
              />
              {visibleErrors.author ? <p className="field-error">{visibleErrors.author}</p> : <p className="field-hint">O nome é exibido publicamente junto da ideia.</p>}
            </div>

            <div className="field field-full">
              <div className="field-label-row">
                <label className="field-label" htmlFor={`${id}-description`}>Descrição <span className="field-required">*</span></label>
                <span className={`field-counter ${description.length > DESCRIPTION_MAX ? "is-over" : ""}`}>{description.length}/{DESCRIPTION_MAX}</span>
              </div>
              <textarea
                id={`${id}-description`}
                className={`field-input field-textarea ${visibleErrors.description ? "has-error" : ""}`}
                name="description"
                placeholder="Descreva a ideia com contexto suficiente para outras pessoas entenderem e comentarem."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, description: true }))}
                maxLength={DESCRIPTION_MAX + 50}
                rows={5}
                required
              />
              {visibleErrors.description ? <p className="field-error">{visibleErrors.description}</p> : null}
            </div>

            <div className="field field-full">
              <div className="field-label-row">
                <label className="field-label" htmlFor={`${id}-tags`}>Tags <span className="field-optional">(opcional)</span></label>
                <span className="field-counter">{tags.length}/5</span>
              </div>
              <input
                id={`${id}-tags`}
                className={`field-input ${visibleErrors.tags ? "has-error" : ""}`}
                type="text"
                name="tags"
                placeholder="Ex.: produto, processo, cultura"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, tags: true }))}
                autoComplete="off"
              />
              {visibleErrors.tags ? <p className="field-error">{visibleErrors.tags}</p> : <p className="field-hint">Separe por vírgula. Até 5 tags, sem duplicadas.</p>}
              {tags.length > 0 ? (
                <div className="composer-tags-preview" aria-label="Tags detectadas">
                  {tags.map((tag) => <Tag key={tag.toLocaleLowerCase("pt-BR")} label={tag} asButton={false} tone="neutral" />)}
                </div>
              ) : null}
            </div>
          </div>

          {localError || error ? <p className="form-feedback form-feedback-error" role="alert">{localError || error}</p> : null}

          <div className="composer-actions">
            <p className="composer-actions-note">Ao publicar, a ideia aparece no mural para qualquer pessoa.</p>
            <div className="composer-actions-buttons">
              <Button type="button" variant="ghost" onClick={closeAndResetIfClean} disabled={submitting}>Cancelar</Button>
              <Button type="submit" loading={submitting} disabled={!canSubmit}>
                Publicar ideia
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

function validate(values: { title: string; description: string; author: string; tagsInput: string }): FieldErrors {
  const errors: FieldErrors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const author = values.author.trim();
  const tags = parseTagsInput(values.tagsInput);
  const rawTags = values.tagsInput.split(/[,\n]/).map((t) => t.trim()).filter(Boolean);

  if (!title) errors.title = "Informe um título.";
  else if (title.length > TITLE_MAX) errors.title = `O título deve ter no máximo ${TITLE_MAX} caracteres.`;

  if (!description) errors.description = "Descreva a sua ideia.";
  else if (description.length > DESCRIPTION_MAX) errors.description = `A descrição deve ter no máximo ${DESCRIPTION_MAX} caracteres.`;

  if (!author) errors.author = "Informe seu nome.";
  else if (author.length > AUTHOR_MAX) errors.author = `O nome deve ter no máximo ${AUTHOR_MAX} caracteres.`;

  if (rawTags.some((t) => t.length > 30)) errors.tags = "Cada tag deve ter no máximo 30 caracteres.";
  else if (tags.length > 5) errors.tags = "Use no máximo 5 tags.";

  return errors;
}
