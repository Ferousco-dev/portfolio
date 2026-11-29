import { getGitHubReadmeHtml } from "@/lib/github-readme";

export const revalidate = 60;

export default async function Home() {
  const readmeHtml = await getGitHubReadmeHtml();

  return (
    <main className="relative flex min-h-dvh flex-1 flex-col justify-center bg-[#020408] text-[#f0f6fc]">
      <div className="mx-auto w-full max-w-[1040px] px-5 py-5 sm:px-10 sm:py-6">
        <div className="mb-2 flex justify-end sm:fixed sm:top-5 sm:right-6 sm:z-10 sm:mb-0">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#21262d] bg-[#0b0e14]/90 px-4 py-1.5 text-sm font-medium text-[#f0f6fc] backdrop-blur-sm transition-colors hover:border-[#30363d] hover:bg-[#161b22] active:bg-[#161b22]"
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
