import Link from "next/link";
import { Search } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";

export interface FilterSelect {
  name: string;
  label: string;
  value?: string;
  options: { value: string; label: string }[];
  allLabel?: string;
}

/** GET filter form: works without JavaScript and keeps filters in the URL. */
export function FilterBar({ basePath, search, selects }: { basePath: string; search?: { value?: string; placeholder: string }; selects: FilterSelect[] }) {
  const active = Boolean(search?.value || selects.some((select) => select.value));
  return (
    <form method="get" action={basePath} role="search" className="mb-6 flex flex-wrap items-end gap-3">
      {search ? (
        <label className="min-w-56 flex-1">
          <span className="mb-1 block text-xs font-semibold text-ink-600">Search</span>
          <span className="relative block">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-500" aria-hidden="true" />
            <Input name="q" type="search" defaultValue={search.value} placeholder={search.placeholder} className="h-10 pl-9" />
          </span>
        </label>
      ) : null}
      {selects.map((select) => (
        <label key={select.name} className="min-w-40">
          <span className="mb-1 block text-xs font-semibold text-ink-600">{select.label}</span>
          <Select name={select.name} defaultValue={select.value ?? ""} className="h-10">
            <option value="">{select.allLabel ?? "All"}</option>
            {select.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
      ))}
      <button type="submit" className={buttonClasses("primary", "sm", "h-10")}>
        Apply
      </button>
      {active ? (
        <Link href={basePath} className="h-10 content-center text-sm font-semibold text-forest-700 underline underline-offset-4">
          Clear
        </Link>
      ) : null}
    </form>
  );
}
