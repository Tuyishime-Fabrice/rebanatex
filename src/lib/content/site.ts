import { navigation, siteSettings } from "@/content/settings";
import { pages } from "@/content/pages";
import type { NavMenus, PageContent, SiteSettings } from "./types";

export type { NavItem, NavMenus, PageContent, PageSection, SiteSettings } from "./types";

/*
 * Site-wide content is kept in code (src/content) so every page renders fully
 * without a database. The locale argument is kept for when translated content
 * is added; until then every locale falls back to English.
 */

export async function getSiteSettings(_locale: string): Promise<SiteSettings> {
  return siteSettings;
}

export async function getNavigation(_locale: string): Promise<NavMenus> {
  return navigation;
}

export async function getPage(key: string, _locale: string): Promise<PageContent | null> {
  const page = pages[key];
  return page && page.published !== false ? page : null;
}
