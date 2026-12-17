import { notFound } from "next/navigation";
import Site from "../Site";

const titles: Record<string, string> = {
  services: "Facility services",
  solutions: "Contract solutions",
  about: "About us",
  partners: "Our partners",
  contact: "Get in touch",
};
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(titles).map((section) => ({ section }));
}
type Props = { params: Promise<{ section: string }> };
export async function generateMetadata({ params }: Props) {
  return { title: titles[(await params).section] + " | ZLynx Enterprise" };
}
export default async function Page({ params }: Props) {
  const { section } = await params;
  if (!Object.hasOwn(titles, section)) notFound();
  return <Site section={section} />;
}
