import Config from "@/models/config";

/** Resolve a validated relative R2 object path against the configured AR assets origin. */
export function getR2URL(path: string) {
  if (typeof path !== "string") {
    throw new Error("Invalid R2 asset path: expected a string");
  }
  const trimmed = path.trim();
  if (!trimmed || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(trimmed)) {
    throw new Error(`Invalid R2 asset path: "${path}"`);
  }
  const base = Config.r2ARAssetsBaseURL.replace(/\/+$/, "");
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${base}${normalizedPath}`;
}
