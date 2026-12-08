/**
 * Retry a Supabase query when it returns an error (network blip, slow cold start).
 * Supabase query builders are thenables, so pass a function that builds the query:
 *
 *   const { data, error } = await withRetry(() => supabase.from("projects").select("*"));
 *
 * Returns the last result; callers decide what to do if `error` is still set.
 */
export async function withRetry<T extends { error: unknown }>(
  run: () => PromiseLike<T>,
  attempts = 3,
): Promise<T> {
  let last!: T;
  for (let i = 0; i < attempts; i++) {
    last = await run();
    if (!last.error) return last;
    if (i < attempts - 1) await new Promise((r) => setTimeout(r, 250 * (i + 1)));
  }
  return last;
}

/** Thrown when project data can't be loaded; renders the error page with a 500, which is never cached. */
export class DataUnavailableError extends Error {
  constructor(what: string) {
    super(`${what} is temporarily unavailable`);
    this.name = "DataUnavailableError";
  }
}
