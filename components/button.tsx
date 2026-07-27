import { Button as HeroButton } from "@heroui/button";
import { extendVariants } from "@heroui/system";

export const Button = extendVariants(HeroButton, {
  variants: {
    color: {
      primary: "bg-primary-600 text-white",
    },
  },
});
