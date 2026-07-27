"use client";

import { UiCatalog } from "@/components/catalog/types";

type CatalogListProps = {
  catalogs: UiCatalog[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function CatalogList({
  catalogs,
  selectedId,
  onSelect,
}: CatalogListProps) {
  if (catalogs.length === 0) {
    return (
      <div className="rounded-3xl bg-white px-3 py-4.5 text-sm text-gray-600">
        Belum ada katalog
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {catalogs.map((catalog) => {
        const isSelected = catalog.id === selectedId;

        return (
          <button
            key={catalog.id}
            type="button"
            onClick={() => onSelect(catalog.id)}
            className={`flex w-full items-center justify-between gap-4 rounded-3xl px-3 py-4 text-left transition-colors ${
              isSelected ? "bg-primary-50" : "bg-white hover:opacity-80"
            }`}
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-gray-800">
                {catalog.name}
              </div>
              <div className="text-xs text-gray-500">{catalog.createdAt}</div>
            </div>
            <div
              className={`h-2.5 w-2.5 rounded-full ${
                isSelected ? "bg-primary-500" : "bg-gray-300"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
