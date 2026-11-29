import { marked } from "marked";

export const GITHUB_OWNER = "Ferousco-dev";
export const GITHUB_REPO = "Ferousco-dev";
export const GITHUB_BRANCH = "main";
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;

const RAW_BASE_URL = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/`;
const BLOB_BASE_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/`;

function resolveRelativeUrl(url: string, baseUrl: string): string {
  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return trimmed;
  }

  const normalized = trimmed.replace(/^\.?\//, "");
  return `${baseUrl}${normalized}`;
}

function postProcessHtml(html: string): string {
  // Unwrap GitHub's outer <div id="readme"><article ...>...</article></div> wrapper if present
  const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  let processed = articleMatch ? articleMatch[1] : html;

  // Rewrite relative img src attributes to raw.githubusercontent.com
  processed = processed.replace(
    /(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi,
    (_match, prefix: string, quote: string, src: string) => {
      const resolved = resolveRelativeUrl(src, RAW_BASE_URL);
      return `${prefix}${quote}${resolved}${quote}`;
    },
  );

  // Rewrite relative source srcset attributes (for <picture> elements in GitHub READMEs)
  processed = processed.replace(
    /(<source\b[^>]*?\bsrcset=)(["'])([^"']+)\2/gi,
    (_match, prefix: string, quote: string, srcset: string) => {
      const resolved = resolveRelativeUrl(srcset, RAW_BASE_URL);
      return `${prefix}${quote}${resolved}${quote}`;
    },
  );

  // Rewrite relative anchor href attributes to github.com blob URLs
  processed = processed.replace(
    /(<a\b[^>]*?\bhref=)(["'])([^"']+)\2/gi,
    (_match, prefix: string, quote: string, href: string) => {
      const resolved = resolveRelativeUrl(href, BLOB_BASE_URL);
      return `${prefix}${quote}${resolved}${quote}`;
    },
  );

  // Open external links in a new tab safely
  processed = processed.replace(
    /<a\b([^>]*?\bhref=["']https?:\/\/[^"']+["'][^>]*)>/gi,
    (match, attrs: string) => {
      if (/\btarget=/i.test(attrs)) return match;
      return `<a${attrs} target="_blank" rel="noopener noreferrer">`;
    },
  );

  // Inject GitHub profile badge beside the LinkedIn badge by default (avoid duplicates)
  const githubProfileUrl = `https://github.com/${GITHUB_OWNER}`;
  const githubBadgeHtml = ` <a href="${githubProfileUrl}" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&amp;logo=github&amp;logoColor=white" alt="GitHub" style="max-width: 100%;"></a>`;

  processed = processed.replace(
    /(<p\b[^>]*align=["']center["'][^>]*>)([\s\S]*?)(<\/p>)/i,
    (fullMatch, openTag: string, inner: string, closeTag: string) => {
      if (!/linkedin\.com/i.test(inner)) return fullMatch;
      if (new RegExp(`href=["']${githubProfileUrl}/?["']`, "i").test(inner)) {
        return fullMatch;
      }
      const updatedInner = inner.replace(
        /(<a\b[^>]*linkedin\.com[^>]*>[\s\S]*?<\/a>)/i,
        `$1${githubBadgeHtml}`,
      );
      return `${openTag}${updatedInner}${closeTag}`;
    },
  );

  return processed;
}

async function fetchGitHubRenderedHtml(): Promise<string | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.html+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Ferousco-dev-portfolio",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/readme`,
      {
        headers,
        next: { revalidate: 60 },
      },
    );

    if (!res.ok) return null;
    const html = await res.text();
    return postProcessHtml(html);
  } catch {
    return null;
  }
}

async function fetchRawMarkdownFallback(): Promise<string | null> {
  try {
    const res = await fetch(`${RAW_BASE_URL}README.md`, {
      headers: { "User-Agent": "Ferousco-dev-portfolio" },
      next: { revalidate: 60 },
    });

    if (!res.ok) return null;
    const markdown = await res.text();
    const rendered = await marked.parse(markdown, { gfm: true, breaks: false });
    return postProcessHtml(rendered);
  } catch {
    return null;
  }
}

export async function getGitHubReadmeHtml(): Promise<string> {
  const fromApi = await fetchGitHubRenderedHtml();
  if (fromApi) return fromApi;

  const fromRaw = await fetchRawMarkdownFallback();
  if (fromRaw) return fromRaw;

  return `<h1 align="center">Feranmi Oresajo</h1><p align="center">Unable to load README from <a href="${GITHUB_REPO_URL}" target="_blank" rel="noopener noreferrer">${GITHUB_OWNER}/${GITHUB_REPO}</a> right now.</p>`;
}
