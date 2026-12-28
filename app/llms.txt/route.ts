import { getDictionary, locales } from "@/lib/i18n";
import { allPaths, describe, pageUrl } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamic = "force-static";

/** Yapay zekâ arama motorları için sitenin kısa özeti (llmstxt.org biçiminde) */
export function GET() {
  const en = getDictionary("en");
  const lines = [`# ${site.name}`, "", `> ${en.meta.description}`, "", en.footer.notice, ""];

  for (const locale of locales) {
    const { meta } = getDictionary(locale);
    lines.push(`## ${locale === "tr" ? "Türkçe" : "English"}`, "", `- [${meta.title}](${pageUrl(locale)}): ${meta.description}`);
    for (const path of allPaths) {
      const { title, description } = describe(locale, path);
      lines.push(`- [${title}](${pageUrl(locale, path)}): ${description}`);
    }
    lines.push("");
  }
  lines.push("## FAQ", "", ...en.faq.items.map(({ q, a }) => `- **${q}** ${a}`), "");

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
