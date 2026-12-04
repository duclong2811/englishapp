import type { ReactNode } from "react";

export const CONTACT_EMAIL = "duclong.reg@gmail.com";
export const UPDATED = "4/12/2026";

/** A plain reading page for the privacy policy and the terms of use. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-[42rem]">
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-ink-soft">Cập nhật ngày {UPDATED}</p>
      <div className="mt-8 flex flex-col gap-4 leading-relaxed text-pretty [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-5 [&_a]:font-medium [&_a]:text-accent [&_a]:underline">
        {children}
      </div>
    </article>
  );
}
