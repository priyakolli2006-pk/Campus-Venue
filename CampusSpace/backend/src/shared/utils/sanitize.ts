export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

export function cleanString(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function buildShortId(prefix: string): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ts = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${ts}${rand}`;
}

export function csvCell(value: unknown): string {
  const str = value === undefined || value === null ? '' : String(value);
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}
