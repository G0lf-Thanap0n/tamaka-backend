export function normalizePostSearch(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}
