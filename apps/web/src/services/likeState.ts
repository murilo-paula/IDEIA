const STORAGE_KEY = "ideia-liked-ideas";

function readIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === "string"));
  } catch {
    return new Set();
  }
}

function writeIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

export function getLikedIdeaIds(): Set<string> {
  return readIds();
}

export function isIdeaLiked(id: string): boolean {
  return readIds().has(id);
}

export function setIdeaLiked(id: string, liked: boolean): void {
  const ids = readIds();
  if (liked) ids.add(id);
  else ids.delete(id);
  writeIds(ids);
}
