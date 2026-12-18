import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo compact />
          <p className="footer-tagline">Toda mudança começa com uma ideia.</p>
        </div>
        <div className="footer-meta">
          <p className="footer-note">Mural público colaborativo.</p>
          <p className="footer-note footer-note-muted">MVP — frontend e API em evolução.</p>
        </div>
      </div>
    </footer>
  );
}
