import { REPO, VERSION } from "./config";

export interface ReleaseInfo {
  version: string;
  url: string;
  live: boolean;
}

export const FALLBACK_RELEASE: ReleaseInfo = {
  version: VERSION,
  url: `${REPO}/releases`,
  live: false,
};

export async function fetchLatestRelease(
  signal?: AbortSignal,
): Promise<ReleaseInfo> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);
  if (signal) {
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  try {
    const res = await fetch(
      "https://api.github.com/repos/Subhra-Rr/SS-Retro-Bot/releases/latest",
      {
        signal: controller.signal,
        headers: { Accept: "application/vnd.github+json" },
      },
    );
    if (!res.ok) return FALLBACK_RELEASE;
    const data = (await res.json()) as {
      tag_name?: string;
      html_url?: string;
      draft?: boolean;
      prerelease?: boolean;
    };
    if (data.draft || data.prerelease || !data.tag_name) {
      return FALLBACK_RELEASE;
    }
    return {
      version: data.tag_name,
      url: data.html_url || `${REPO}/releases`,
      live: true,
    };
  } catch {
    return FALLBACK_RELEASE;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
