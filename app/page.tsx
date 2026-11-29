import { getGitHubReadmeHtml } from "@/lib/github-readme";

export const revalidate = 60;

export default async function Home() {
  const readmeHtml = await getGitHubReadmeHtml();

  return (
    <main className="flex-1 bg-[#020408] text-[#f0f6fc]">
      <div className="mx-auto w-full max-w-[980px] px-4 py-6 sm:px-8 sm:py-12">
        <div className="mb-5 flex justify-end sm:mb-6">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#21262d] bg-[#0b0e14] px-3.5 py-2 text-xs font-medium text-[#f0f6fc] transition-colors hover:border-[#30363d] hover:bg-[#161b22] active:bg-[#161b22] sm:min-h-0 sm:py-1.5"
          >
            Resume ↗
          </a>
        </div>

        <article
          className="markdown-body"
          dangerouslySetInnerHTML={{ __html: readmeHtml }}
        />
      </div>
    </main>
  );
}
