/**
 * Read an environment variable and strip all whitespace. API keys never contain
 * spaces or line breaks, but a key pasted from a dashboard sometimes does, and a
 * line break makes the HTTP client reject the header.
 */
export function cleanEnv(name: string): string | undefined {
  const raw = process.env[name];
  if (!raw) return undefined;
  const v = raw.replace(/\s+/g, "");
  return v || undefined;
}
