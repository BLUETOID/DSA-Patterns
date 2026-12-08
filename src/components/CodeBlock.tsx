import { useMemo, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import { Check, Copy, Code2 } from 'lucide-react';

interface CodeBlockProps {
  title: string;
  code: string;
}

export function CodeBlock({ title, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => code.trim().split('\n'), [code]);

  const highlightedHtml = useMemo(() => {
    return Prism.highlight(code.trim(), Prism.languages.cpp, 'cpp');
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy for non-HTTPS contexts
      const ta = document.createElement('textarea');
      ta.value = code.trim();
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="battle-card overflow-hidden rounded-2xl">
      {/* Editor top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#364659] bg-[#131920] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff6b8b]" />
            <span className="h-3 w-3 rounded-full bg-[#ffb074]" />
            <span className="h-3 w-3 rounded-full bg-[#4dd4d0]" />
          </div>
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-[#4dd4d0]" />
            <span className="font-mono text-xs font-semibold text-[#f5efe6] sm:text-sm">
              {title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-md border border-[#ffb074]/40 bg-[#ffb074]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#ffb074] sm:inline">
            C++17
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className={`battle-btn flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-bold ${
              copied
                ? 'border-[#7ce0a3] bg-[#7ce0a3]/20 text-[#7ce0a3]'
                : 'bg-[#1f2833] text-[#f5efe6] hover:text-[#4dd4d0]'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy C++
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code body with line numbers */}
      <div className="max-w-full overflow-x-auto bg-[#161c24] py-3.5 sm:py-4">
        <div className="flex min-w-max">
          <div
            aria-hidden="true"
            className="select-none border-r border-[#283442] px-2.5 text-right font-mono text-[0.8125rem] leading-[1.65] text-[#5c728a] sm:px-4 sm:text-[0.875rem]"
          >
            {lines.map((_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>
          <pre className="language-cpp m-0 flex-1 px-3 sm:px-5">
            <code
              className="language-cpp"
              dangerouslySetInnerHTML={{ __html: highlightedHtml }}
            />
          </pre>
        </div>
      </div>
    </div>
  );
}
