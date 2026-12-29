import { urlOf } from "@/lib/metadata";

// Without the replacement, a "</script>" in a text would end the script.
const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />
);

/** Where a page is on the site. Search engines show it in place of the address. */
export function Breadcrumbs({ steps }: { steps: { name: string; path: string }[] }) {
  const all = [{ name: "Docs", path: "/" }, ...steps];
  return (
    <JsonLd
      data={{
        "@type": "BreadcrumbList",
        itemListElement: all.map(({ name, path }, index) => ({ "@type": "ListItem", position: index + 1, name, item: urlOf(path) })),
      }}
    />
  );
}

/** The name that search engines show for the site. */
export const SiteName = () => <JsonLd data={{ "@type": "WebSite", name: "discord.rt docs", alternateName: "discord.rt", url: urlOf("/") }} />;
