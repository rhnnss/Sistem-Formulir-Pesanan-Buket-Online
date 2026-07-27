import { SVGProps } from "react";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

// Re-export all types
export * from "./customer";
export * from "./dashboard";
export * from "./order";
export * from "./paper-catalog";
export * from "./payment-method";
export * from "./product-catalog";
export * from "./store";
