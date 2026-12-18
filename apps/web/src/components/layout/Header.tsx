import { Logo } from "./Logo";

interface Props {
  onNewIdea: () => void;
  ideaCount: number;
}

export function Header({ onNewIdea, ideaCount }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(231,228,221,0.8)] bg-[rgba(247,246,242,0.92)] backdrop-blur-[10px]">
      <div className="container flex min-h-[68px] md:min-h-[76px] items-center justify-between gap-4 md:gap-6 py-[14px]">
        <a className="inline-flex shrink-0 text-ink" href="#top" aria-label="IDEIA, ir para o início">
          <Logo />
        </a>
        <div className="flex items-center gap-4 md:gap-7">
          <p className="hidden md:inline-flex items-center gap-2 text-[14px] text-muted whitespace-nowrap" aria-label={`${ideaCount} ideias no mural`}>
            <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#7FAF93] shadow-[0_0_0_3px_rgba(127,175,147,0.16)]" aria-hidden="true" />
            <span className="font-semibold text-text tabular-nums">{ideaCount}</span>
            <span className="">{ideaCount === 1 ? "ideia no mural" : "ideias no mural"}</span>
          </p>
          <nav className="hidden md:flex items-center gap-5" aria-label="Navegação principal">
            <a className="text-[14px] font-medium text-text py-[6px] transition-colors duration-150 hover:text-coral" href="#mural">Mural</a>
            <a className="text-[14px] font-medium text-muted py-[6px] transition-colors duration-150 hover:text-coral" href="#sobre">Sobre</a>
          </nav>
          <button type="button" className="btn btn-primary shrink-0 px-[14px] sm:px-5" onClick={onNewIdea}>
            <span className="btn-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </span>
            <span className="btn-label hidden sm:inline">Publicar ideia</span>
          </button>
        </div>
      </div>
    </header>
  );
}
