import Image from "next/image";
import Link from "next/link";
import { Sheet } from "@/components/paper/sheet";
import { getT } from "@/lib/i18n/server";

const CAST = [
  { src: "/img/demo2.png", className: "left-0 top-10 -rotate-6" },
  { src: "/img/nerdcat.png", className: "right-0 top-4 rotate-6" },
  { src: "/img/demo1.png", className: "left-1/2 top-0 -translate-x-1/2" },
];

/** The close, on the torn ink sheet: the page's one action again beside a small cast. */
export function StartBand({ lang }: { lang: string }) {
  const t = getT(lang);
  return (
    <Sheet tone="night" seed={88} aria-labelledby="start-head" className="mt-[var(--section-gap-s)]">
      <div className="container grid items-center gap-x-16 gap-y-12 py-[var(--section-gap-s)] lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <h2 id="start-head" className="text-display">
            {t("home.start.title")}
          </h2>
          <p className="text-lead text-ink-2">{t("home.start.body")}</p>
          <div className="mt-2 flex flex-wrap gap-4">
            <Link href="/auth/signup" className="btn btn--primary btn--lg">
              {t("home.start.signup")}
            </Link>
            <Link href="/auth/login" className="btn btn--lg">
              {t("common.signIn")}
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="relative mx-auto aspect-[5/3.4] w-full max-w-[560px]">
          {CAST.map((c) => (
            <div key={c.src} className={`sheet absolute w-[48%] ${c.className}`}>
              <div className="rounded-card bg-[oklch(98.8%_0.007_95)] p-2.5">
                <div className="relative aspect-[4/5] overflow-hidden rounded-stock">
                  <Image src={c.src} alt="" fill sizes="280px" className="object-cover" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
