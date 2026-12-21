import { SiteHeader } from "@/components/site-header";
import { site } from "@/site.config";

export default function NotFound() {
  return (
    <>
      <SiteHeader back={{ href: "/", label: site.labels.home }} />
      <main className="mx-auto max-w-5xl px-5 pt-12 sm:px-10">
        <h1 className="text-4xl font-semibold tracking-tight">Такої сторінки немає</h1>
      </main>
    </>
  );
}
