import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalogDev } from "../../catalog-mode";
import { sortedCatalog } from "../../catalog";
import { ManagerUI } from "./manager-ui";

export const metadata: Metadata = {
  title: "Component manager — TavrixUI",
  description: "Manage component status while developing TavrixUI.",
};

export default function ManagerPage() {
  if (!catalogDev) notFound();
  return <ManagerUI items={sortedCatalog} />;
}
