const OPTIMIZABLE_HOSTS = new Set(["cdn-portfolio.amanakhter.dev"]);

export function isNextOptimizableImageUrl(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  try {
    const { protocol, hostname } = new URL(src);
    if (protocol !== "https:") return false;
    return OPTIMIZABLE_HOSTS.has(hostname) || hostname.endsWith(".r2.dev");
  } catch {
    return false;
  }
}
