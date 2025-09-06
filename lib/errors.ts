export function toJsonError(err: any, fallback = 500) {
  const status = err?.status ?? fallback;
  return { status, body: { error: err?.message ?? "Server error" } };
}
