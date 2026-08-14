import type { Metadata } from "next";
import { Account } from "@/features/account/account";

export const metadata: Metadata = {
  title: "Account",
  description: "Your published products, clones, favourites and Coston2 transaction history."
};

export default function AccountPage() {
  return <Account />;
}
