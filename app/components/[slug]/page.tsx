import { redirect } from "next/navigation";
import { SORTED_REGISTRY, getComponentBySlug, getComponentMenuHref, slugify } from "../registry";

export function generateStaticParams() {
  return SORTED_REGISTRY.map((c) => ({ slug: slugify(c.name) }));
}

/** Redireciona rotas antigas /components/[slug] direto para a demonstração real. */
export default async function ComponentRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = getComponentBySlug(slug);
  redirect(found ? getComponentMenuHref(found.entry) : `/components#${slug}`);
}
