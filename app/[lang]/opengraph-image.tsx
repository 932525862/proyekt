import { connection } from "next/server";
import { notFound } from "next/navigation";
import { company, getDictionary, isLocale, locales } from "@/lib/i18n";
import { getFeatured, getPartners } from "@/lib/data";
import { photos } from "@/lib/media";
import { nbsp, ogSize, renderOg } from "@/lib/og";

export const alt = `${company.name} — analytical instruments, reagents and lab services`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  await connection();
  const d = getDictionary(lang);
  const [featured, partners] = await Promise.all([getFeatured(), getPartners()]);
  return renderOg({
    eyebrow: d.meta.tagline,
    title: `${d.hero.title1} ${d.hero.titleEm} ${d.hero.title2}`,
    subtitle: partners.map(nbsp).join(" · "),
    images: featured.slice(0, 4).map(({ product, category }) => {
      const media = product.image ?? category.image ?? { ...photos.pipette, fit: "cover" as const };
      return { src: media.src, cover: media.fit === "cover" };
    }),
    footer: { uz: "Toshkent", ru: "Ташкент", en: "Tashkent" }[lang],
  });
}
