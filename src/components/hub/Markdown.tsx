import { Fragment, type ReactNode } from "react";

function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((p, i) =>
    p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith("*") && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : <Fragment key={i}>{p}</Fragment>,
  );
}

/** Minimal formatter: ## headings, - lists, > example lines, **bold**, *italic*. */
export function Markdown({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-4 leading-relaxed">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (b.startsWith("## ")) return <h3 key={i} className="pt-2 text-xl">{b.slice(3)}</h3>;
        if (lines.every((l) => l.startsWith("- ")))
          return <ul key={i} className="list-disc space-y-1 pl-5">{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
        if (lines.every((l) => l.startsWith("> ")))
          return <div key={i} className="space-y-1 border-l-2 border-terracotta bg-terracotta-soft/40 py-2 pl-4 italic">{lines.map((l, j) => <p key={j}>{inline(l.slice(2))}</p>)}</div>;
        return <p key={i}>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>;
      })}
    </div>
  );
}
