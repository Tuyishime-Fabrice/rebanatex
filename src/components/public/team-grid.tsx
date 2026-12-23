"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { SocialIcon } from "@/components/ui/social-icon";
import type { TeamMember } from "@/lib/content/company";
import { publicStorageUrl } from "@/lib/storage";

/** Team portraits; members with a bio open the design's profile pop-up. */
export function TeamGrid({ members }: { members: TeamMember[] }) {
  const t = useTranslations("about");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<TeamMember | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active && !dialog.open) dialog.showModal();
    if (!active && dialog.open) dialog.close();
  }, [active]);

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
        {members.map((member) => {
          const src = publicStorageUrl(member.photoPath);
          const photo = (
            <span className="relative block aspect-[300/400] overflow-hidden rounded-sm bg-fibre-100">
              {src ? (
                <Image src={src} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0" />
              ) : (
                // No portrait yet: initials in the same frame, so the row stays consistent.
                <span className="absolute inset-0 grid place-items-center font-display text-5xl font-medium text-forest-900/60" aria-hidden="true">
                  {member.fullName
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join("")}
                </span>
              )}
            </span>
          );
          return (
            <li key={member.id} className="group">
              {member.bio ? (
                <button type="button" onClick={() => setActive(member)} className="block w-full text-left" aria-label={t("openProfile", { name: member.fullName })}>
                  {photo}
                </button>
              ) : (
                photo
              )}
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-sans text-sm font-semibold text-ink-950">{member.fullName}</h3>
                  <p className="text-xs text-ink-500">{member.roleTitle}</p>
                </div>
                {member.linkedinUrl ? (
                  <a
                    href={member.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-ink-950 text-white hover:bg-forest-800"
                    aria-label={`LinkedIn profile of ${member.fullName}`}
                  >
                    <SocialIcon network="LinkedIn" className="size-3.5" />
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <dialog
        ref={dialogRef}
        onClose={() => setActive(null)}
        onClick={(event) => event.target === dialogRef.current && setActive(null)}
        aria-labelledby="profile-name"
        className="m-auto w-[min(1040px,calc(100%-2rem))] max-w-none rounded-xl bg-fibre-50 p-0 shadow-2xl backdrop:bg-forest-950/50"
      >
        {active ? (
          <div className="relative grid gap-8 p-6 sm:p-10 md:grid-cols-[429fr_476fr] md:items-center">
            <button type="button" onClick={() => setActive(null)} className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-fibre-50/90 hover:bg-fibre-100" aria-label={t("closeProfile")}>
              <X className="size-5" aria-hidden="true" />
            </button>
            <span className="relative block aspect-[429/522] overflow-hidden rounded-md bg-fibre-100">
              {publicStorageUrl(active.photoPath) ? (
                <Image src={publicStorageUrl(active.photoPath)!} alt={active.fullName} fill sizes="(min-width: 768px) 430px, 100vw" className="object-cover" />
              ) : (
                <span className="fibre-texture absolute inset-0" />
              )}
            </span>
            <div>
              <p className="text-xs text-ink-500 uppercase">{active.roleTitle}</p>
              <h2 id="profile-name" className="heading-3 mt-1">
                {active.fullName}
              </h2>
              <p className="mt-5 text-[0.9375rem] leading-[1.6] whitespace-pre-line text-ink-600">{active.bio}</p>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
