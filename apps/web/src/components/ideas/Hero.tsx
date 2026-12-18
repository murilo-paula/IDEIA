interface Props {
  onNewIdea: () => void;
  onExplore: () => void;
  ideaCount: number;
}

export function Hero({ onNewIdea, onExplore, ideaCount }: Props) {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="section-label hero-label">Mural digital colaborativo</p>
          <h1 id="hero-heading" className="hero-title">
            Toda mudança
            <span className="hero-title-line">começa com uma <span className="hero-title-accent">ideia.</span></span>
          </h1>
          <p className="hero-lead">
            Um espaço público para registrar sugestões, descobrir propostas de outras pessoas e conversar sobre o que pode melhorar.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={onNewIdea}>
              <span className="btn-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </span>
              <span className="btn-label">Publicar uma ideia</span>
            </button>
            <button type="button" className="btn btn-ghost hero-secondary-action" onClick={onExplore}>
              <span className="btn-label">Explorar o mural</span>
              <span className="btn-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
              </span>
            </button>
          </div>
          <div className="hero-stats" aria-label="Resumo do mural">
            <div className="hero-stat">
              <span className="hero-stat-value">{ideaCount}</span>
              <span className="hero-stat-label">{ideaCount === 1 ? "ideia publicada" : "ideias publicadas"}</span>
            </div>
            <div className="hero-stat-sep" aria-hidden="true" />
            <div className="hero-stat">
              <span className="hero-stat-value">público</span>
              <span className="hero-stat-label">sem cadastro para participar</span>
            </div>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-board">
            <div className="hero-note hero-note-main">
              <p className="hero-note-tag">produto</p>
              <p className="hero-note-title">Um mural onde boas ideias não se perdem.</p>
              <p className="hero-note-body">Publique, encontre e discuta sugestões em um só lugar.</p>
              <div className="hero-note-footer">
                <span className="hero-note-author">time IDEIA</span>
                <span className="hero-note-like">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-4.4-9.3-9A5.5 5.5 0 0 1 12 7a5.5 5.5 0 0 1 9.3 5c-2.3 4.6-9.3 9-9.3 9Z" stroke="currentColor" strokeWidth="1.5"/></svg>
                  12
                </span>
              </div>
            </div>
            <div className="hero-note hero-note-side hero-note-yellow">
              <p className="hero-note-tag">processo</p>
              <p className="hero-note-title-sm">Feedback visível para todo mundo.</p>
            </div>
            <div className="hero-note hero-note-side hero-note-green">
              <p className="hero-note-tag">pessoas</p>
              <p className="hero-note-title-sm">Colabore com comentários.</p>
            </div>
            <div className="hero-board-caption">
              <span className="hero-board-line" />
              <span className="hero-board-caption-text">o mural é o ponto de partida</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
