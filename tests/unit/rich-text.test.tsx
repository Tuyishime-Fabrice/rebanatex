import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RichText, plainText } from "@/components/ui/rich-text";

const html = (content: string) => renderToStaticMarkup(<RichText content={content} />);

describe("RichText", () => {
  it("renders the supported markdown subset", () => {
    const out = html("## Title\n\nSome **bold** and *italic* text.\n\n- one\n- two\n\n1. first");
    expect(out).toContain("<h2>Title</h2>");
    expect(out).toContain("<strong>bold</strong>");
    expect(out).toContain("<em>italic</em>");
    expect(out).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(out).toContain("<ol><li>first</li></ol>");
  });

  it("escapes raw HTML", () => {
    const out = html('<script>alert(1)</script><img src=x onerror="alert(1)">');
    expect(out).not.toContain("<script>");
    expect(out).not.toContain("<img");
    expect(out).toContain("&lt;script&gt;");
  });

  it("never renders unsafe link schemes", () => {
    const out = html("[click](javascript:alert(1)) and [ok](https://example.com) and [proto](//evil.example)");
    expect(out).not.toContain("javascript:");
    expect(out).not.toContain('href="//evil.example"');
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('rel="noopener noreferrer"');
  });

  it("renders nothing for empty content", () => {
    expect(html("   ")).toBe("");
  });

  it("produces plain text for meta descriptions", () => {
    expect(plainText("## Heading\n**Bold** [link](https://x.y)")).toBe("Heading Bold link");
  });
});

describe("RichText callouts", () => {
  it("renders > lines as a blockquote and merges consecutive lines", () => {
    const out = html("Intro.\n\n> First line\n> second line\n\n> Another");
    expect(out).toContain("<blockquote>First line second line</blockquote>");
    expect(out).toContain("<blockquote>Another</blockquote>");
  });
});
