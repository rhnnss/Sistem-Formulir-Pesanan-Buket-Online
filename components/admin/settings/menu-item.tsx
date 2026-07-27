"use client";

import Link from "next/link";
import { BiChevronRight } from "react-icons/bi";

type MenuItemProps = {
  label: string;
  href?: string;
  onClick?: () => void;
  position?: "top" | "middle" | "bottom" | "single";
};

export function MenuItem({
  label,
  href,
  onClick,
  position = "middle",
}: MenuItemProps) {
  const roundingClasses = {
    top: "rounded-t-3xl rounded-b-sm",
    middle: "rounded-sm",
    bottom: "rounded-t-sm rounded-b-3xl",
    single: "rounded-3xl",
  };

  const content = (
    <div
      className={`flex cursor-pointer items-center justify-between gap-6 bg-white px-3 py-4.5 transition-colors hover:opacity-80 ${roundingClasses[position]}`}
    >
      <p className="text-sm leading-5 text-gray-700">{label}</p>
      <BiChevronRight className="text-2xl text-gray-400" />
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return <div onClick={onClick}>{content}</div>;
}
