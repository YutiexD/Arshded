import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-32 text-center">
      <Compass size={40} className="text-zinc-700" />
      <h1 className="mt-6 text-4xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-4 leading-7 text-zinc-400">
        That route does not exist. If you were looking for a product, it lives in the marketplace.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button>Back to home</Button>
        </Link>
        <Link href="/marketplace">
          <Button variant="secondary">Browse marketplace</Button>
        </Link>
      </div>
    </div>
  );
}
