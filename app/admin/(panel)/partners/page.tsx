import type { Metadata } from "next";
import { PartnersForm } from "@/components/admin/PartnersForm";
import { PageHeader } from "@/components/admin/ui";
import { savedPartners } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Hamkorlar" };

export default async function PartnersPage() {
  const partners = await savedPartners();

  return (
    <>
      <PageHeader title="Hamkorlar" sub="Bosh sahifadagi rasmiy hamkorlar ro'yxati" />
      <PartnersForm partners={partners} />
    </>
  );
}
