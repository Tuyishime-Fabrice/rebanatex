"use client";

import { Suspense, type ComponentProps } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string; activeClassName?: string };

function ActiveNavLink({ href, className, activeClassName, children, ...props }: NavLinkProps) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={cn(className, active && activeClassName)} {...props}>
      {children}
    </Link>
  );
}

/**
 * Link that marks the current section. The pathname is request data, so the
 * active state streams in; the prerendered shell shows a plain link.
 */
export function NavLink(props: NavLinkProps) {
  const { href, className, activeClassName, children, ...rest } = props;
  void activeClassName;
  return (
    <Suspense
      fallback={
        <Link href={href} className={className} {...rest}>
          {children}
        </Link>
      }
    >
      <ActiveNavLink {...props} />
    </Suspense>
  );
}
