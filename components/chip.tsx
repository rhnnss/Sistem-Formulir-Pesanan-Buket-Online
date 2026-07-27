import { Chip as HeroChip } from "@heroui/chip";
import { extendVariants } from "@heroui/system";

export const Chip = extendVariants(HeroChip, {
  variants: {
    color: {
      yellow: {
        base: "bg-[#EDECDE] text-[#5F5530]",
        content: "font-semibold",
      },
      grey: {
        base: "bg-gray-100 text-gray-600",
        content: "font-semibold",
      },
      primary: {
        base: "bg-info-100 text-info-600",
        content: "font-semibold",
      },
      success: {
        base: "bg-secondary-100 text-secondary-600",
        content: "font-semibold",
      },
      danger: {
        base: "bg-danger-100 text-danger-600",
        content: "font-semibold",
      },
    },
  },
});
