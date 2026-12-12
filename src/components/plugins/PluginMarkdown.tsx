import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

interface PluginMarkdownProps {
  content: string;
  compact?: boolean;
}

export function PluginMarkdown({
  content,
  compact = false,
}: PluginMarkdownProps) {
  return (
    <div
      className={`prose prose-invert max-w-none ${
        compact ? "prose-sm" : "prose-base"
      } prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-slate-100 prose-p:text-slate-300 prose-a:text-emerald-300 prose-a:no-underline hover:prose-a:underline prose-strong:text-white prose-code:rounded prose-code:bg-white/[0.06] prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.85em] prose-code:text-sky-200 prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:border-white/10 prose-pre:bg-[#090A0F] prose-th:font-mono prose-th:text-xs prose-th:text-slate-300 prose-td:text-xs prose-td:text-slate-300 prose-hr:border-white/10 prose-img:rounded-xl prose-img:border prose-img:border-white/10`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
