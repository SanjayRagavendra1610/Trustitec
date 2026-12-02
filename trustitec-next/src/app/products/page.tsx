import type { Metadata } from "next";
import PageTitle from "@/components/PageTitle";
import ProductsClient from "@/components/ProductsClient";
import { STATIC_PAGES } from "@/content/pages";

const page = STATIC_PAGES["products"];

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
};

export default function ProductsPage() {
  return (
    <>
      <PageTitle title={page.bannerTitle} crumbs={page.crumbs} />
      <ProductsClient />
    </>
  );
}
