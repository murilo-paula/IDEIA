import { Logo } from "./Logo";

interface Props {
  onNewIdea: () => void;
  ideaCount: number;
}

export function Header({ onNewIdea, ideaCount }: Props) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="header-brand" href="#top" aria-label="IDEIA, ir para o início">
          <Logo />
        </a>
        <div className="header-right">
          <p className="header-meta" aria-label={`${ideaCount} ideias no mural`}>
            <span className="header-meta-dot" aria-hidden="true" />
            <span className="header-meta-count">{ideaCount}</span>
            <span className="header-meta-label">{ideaCount === 1 ? "ideia no mural" : "ideias no mural"}</span>
          </p>
          <nav className="header-nav" aria-label="Navegação principal">
            <a className="header-link" href="#mural">Mural</a>
            <a className="header-link header-link-muted" href="#sobre">Sobre</a>
          </nav>
          <button type="button" className="btn btn-primary header-cta" onClick={onNewIdea}>
            <span className="btn-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </span>
            <span className="btn-label">Publicar ideia</span>
          </button>
        </div>
      </div>
    </header>
  );
}
