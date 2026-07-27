"use client";

import { ReactNode } from "react";

type ActionCardProps = {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  variant?: "danger" | "warning" | "info";
};

const variantStyles = {
  danger: {
    container: "bg-danger-50 text-danger-600",
    iconWrapper: "bg-danger-200",
  },
  warning: {
    container: "bg-warning-50 text-warning-600",
    iconWrapper: "bg-warning-200",
  },
  info: {
    container: "bg-secondary-100 text-secondary-800",
    iconWrapper: "bg-secondary-200",
  },
};

export function ActionCard({
  icon,
  label,
  onClick,
  variant = "danger",
}: ActionCardProps) {
  const styles = variantStyles[variant];

  return (
    <div
      className={`${styles.container} flex cursor-pointer items-center gap-6 rounded-3xl px-3 py-4.5 transition-colors hover:opacity-80`}
      onClick={onClick}
    >
      <div
        className={`${styles.iconWrapper} flex aspect-square items-center justify-center rounded-xl p-2.5`}
      >
        {icon}
      </div>
      <span className="text-sm leading-5 font-semibold">{label}</span>
    </div>
  );
}
