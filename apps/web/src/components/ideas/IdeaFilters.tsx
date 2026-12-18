import type { IdeaSort } from "../../types/api";
import { Tag } from "../ui/Tag";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  sort: IdeaSort;
  onSortChange: (value: IdeaSort) => void;
  tags: string[];
  activeTag: string | null;
  onTagSelect: (tag: string) => void;
  onClearTag: () => void;
}

export function IdeaFilters({
  search,
  onSearchChange,
  sort,
  onSortChange,
  tags,
  activeTag,
  onTagSelect,
  onClearTag,
}: Props) {
  return (
    <div className="filters">
      <div className="filters-row">
        <div className="search-field">
          <label className="sr-only" htmlFor="idea-search">Buscar nas ideias carregadas</label>
          <span className="search-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6"/><path d="m16.5 16.5 3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          </span>
          <input
            id="idea-search"
            className="search-input"
            type="search"
            placeholder="Buscar por título, descrição ou autor"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          {search ? (
            <button type="button" className="search-clear" onClick={() => onSearchChange("")} aria-label="Limpar busca">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            </button>
          ) : null}
        </div>

        <div className="sort-field">
          <label className="sort-label" htmlFor="idea-sort">Ordenar</label>
          <select
            id="idea-sort"
            className="sort-select"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as IdeaSort)}
          >
            <option value="newest">Mais recentes</option>
            <option value="oldest">Mais antigas</option>
          </select>
        </div>
      </div>

      <div className="filters-tags">
        <div className="filters-tags-head">
          <p className="filters-tags-label">Tags</p>
          {activeTag ? (
            <button type="button" className="filters-clear-tag" onClick={onClearTag}>
              Limpar filtro
            </button>
          ) : (
            <p className="filters-tags-hint">{tags.length > 0 ? "Selecione uma tag para filtrar" : "As tags aparecem conforme as ideias carregam"}</p>
          )}
        </div>
        <div className="filters-tags-list" aria-label="Filtrar por tag">
          {tags.length > 0 ? (
            tags.map((tag) => (
              <Tag
                key={tag.toLocaleLowerCase("pt-BR")}
                label={tag}
                active={activeTag?.toLocaleLowerCase("pt-BR") === tag.toLocaleLowerCase("pt-BR")}
                onClick={() => onTagSelect(tag)}
              />
            ))
          ) : (
            <span className="filters-tags-empty">Nenhuma tag disponível ainda.</span>
          )}
        </div>
        {search.trim() ? <p className="filters-search-note">A busca considera as ideias já carregadas nesta página do mural.</p> : null}
      </div>
    </div>
  );
}
