// One leading slash only, then no backslash, whitespace or control character
const SAFE_PATH = /^\/(?!\/)[^\\\s\x00-\x1f\x7f]*$/;

/** Returns `next` only when it is a path on this origin, to prevent open redirects. */
export function toSafePath(next: string | null | undefined, fallback = "/"): string {
  return next && next.length <= 200 && SAFE_PATH.test(next) ? next : fallback;
}
