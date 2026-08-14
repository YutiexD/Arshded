import type { Metadata } from "next";
import { Dashboard } from "@/features/dashboard/dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Portfolio value, published products, clone activity and performance across every Asset Product you own."
};

export default function DashboardPage() {
  return <Dashboard />;
}
