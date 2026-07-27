import { MenuItem } from "./menu-item";

type MenuGroupProps = {
  items: Array<{
    label: string;
    href?: string;
    onClick?: () => void;
  }>;
};

export function MenuGroup({ items }: MenuGroupProps) {
  if (items.length === 0) return null;

  if (items.length === 1) {
    return (
      <div className="flex flex-col">
        <MenuItem {...items[0]} position="single" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      {items.map((item, index) => {
        const position =
          index === 0
            ? "top"
            : index === items.length - 1
              ? "bottom"
              : "middle";

        return (
          <MenuItem
            key={`${item.label}-${index}`}
            {...item}
            position={position}
          />
        );
      })}
    </div>
  );
}
