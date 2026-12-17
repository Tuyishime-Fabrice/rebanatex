import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Safe renderer for the small Markdown subset editors use in the CMS:
 * paragraphs, "## " / "### " headings, "- " and "1. " lists, "> " callouts,
 * **bold**, *italic* and [links](https://…). Produces React elements only — no raw HTML
 * is ever injected, so editor content cannot execute scripts.
 */
export function RichText({ content, className }: { content: string | null | undefined; className?: string }) {
  if (!content?.trim()) return null;
  return <div className={cn("prose-content", className)}>{parseBlocks(content)}</div>;
}

type Block =
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "h2" | "h3"; text: string }
  | { type: "ul" | "ol"; items: string[] };

function toBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: "p", text: paragraph.join(" ") });
    paragraph = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  let quoteOpen = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      flushList();
      quoteOpen = false;
      continue;
    }
    const quote = /^>\s?(.*)$/.exec(line);
    if (quote) {
      flushParagraph();
      flushList();
      const previous = blocks[blocks.length - 1];
      if (quoteOpen && previous?.type === "quote") previous.text = `${previous.text} ${quote[1]}`.trim();
      else blocks.push({ type: "quote", text: quote[1] });
      quoteOpen = true;
      continue;
    }
    quoteOpen = false;
    const heading = /^(#{2,3})\s+(.*)$/.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({ type: heading[1].length === 2 ? "h2" : "h3", text: heading[2] });
      continue;
    }
    const bullet = /^[-*]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      flushParagraph();
      const type = bullet ? "ul" : "ol";
      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list.items.push((bullet ?? numbered)![1]);
      continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushParagraph();
  flushList();
  return blocks;
}

function parseBlocks(source: string): ReactNode[] {
  return toBlocks(source).map((block, index) => {
    switch (block.type) {
      case "h2":
        return <h2 key={index}>{inline(block.text)}</h2>;
      case "h3":
        return <h3 key={index}>{inline(block.text)}</h3>;
      case "quote":
        return <blockquote key={index}>{inline(block.text)}</blockquote>;
      case "ul":
        return (
          <ul key={index}>
            {block.items.map((item, i) => (
              <li key={i}>{inline(item)}</li>
            ))}
          </ul>
        );
      case "ol":
        return (
          <ol key={index}>
            {block.items.map((item, i) => (
              <li key={i}>{inline(item)}</li>
            ))}
          </ol>
        );
      default:
        return <p key={index}>{inline(block.text)}</p>;
    }
  });
}

const INLINE = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\))/g;

function safeHref(href: string): string | null {
  if (/^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(href)) return href;
  return null;
}

export function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  INLINE.lastIndex = 0;
  while ((match = INLINE.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    if (match[2]) nodes.push(<strong key={match.index}>{match[2]}</strong>);
    else if (match[3]) nodes.push(<em key={match.index}>{match[3]}</em>);
    else if (match[4] && match[5]) {
      const href = safeHref(match[5]);
      nodes.push(
        href ? (
          <a key={match.index} href={href} {...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {match[4]}
          </a>
        ) : (
          <Fragment key={match.index}>{match[4]}</Fragment>
        ),
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** Plain-text version (for meta descriptions and JSON-LD). */
export function plainText(content: string | null | undefined): string {
  if (!content) return "";
  return content
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
