import { useEffect, useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { buildAdminSearchItems, type AdminSearchItem } from "@/lib/admin/nav";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  countryCode: string;
};

export function AdminQuickSearch({ open, onOpenChange, countryCode }: Props) {
  const navigate = useNavigate();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const grouped = useMemo(() => {
    const items = buildAdminSearchItems(countryCode);
    const map = new Map<string, AdminSearchItem[]>();
    for (const item of items) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [countryCode]);

  function handleSelect(item: AdminSearchItem) {
    onOpenChange(false);
    navigate({ to: item.to as never, params: item.params as never });
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder={`Search admin, Chambers (${countryCode}), proposals…`} />
      <CommandList>
        <CommandEmpty>No matching admin page found.</CommandEmpty>
        {grouped.map(([group, items]) => (
          <CommandGroup key={group} heading={group}>
            {items.map((item) => (
              <CommandItem
                key={item.id}
                value={`${item.label} ${item.group} ${item.keywords.join(" ")}`}
                onSelect={() => handleSelect(item)}
              >
                <span>{item.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}