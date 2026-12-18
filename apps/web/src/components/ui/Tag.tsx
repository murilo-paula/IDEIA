import type { ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  tone?: "neutral" | "coral" | "yellow" | "green" | "blue";
  asButton?: boolean;
}

export function Tag({ label, active = false, tone = "neutral", asButton = true, className = "", ...props }: Props) {
  const cls = `tag tag-${tone} ${active ? "is-active" : ""} ${asButton ? "is-button" : ""} ${className}`.trim();
  if (!asButton) {
    return <span className={cls}>#{label}</span>;
  }
  return (
    <button type="button" className={cls} {...props}>
      <span className="tag-hash" aria-hidden="true">#</span>
      {label}
    </button>
  );
}
