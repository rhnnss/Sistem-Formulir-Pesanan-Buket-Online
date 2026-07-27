"use client";

import { cn } from "@heroui/theme";
import { useRouter } from "next/navigation";
import { IoArrowBackSharp } from "react-icons/io5";

type AdminNavbarProps = {
  title: string;
  onBack?: () => void;
  showBackButton?: boolean;
  rightIcon?: React.ReactNode;
  onRightClick?: () => void;
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
  withoutLeftContent?: boolean;
  titleClassName?: string;
};

export function AdminNavbar({
  title,
  onBack,
  showBackButton = true,
  rightIcon,
  withoutLeftContent = false,
  onRightClick,
  leftContent,
  rightContent,
  titleClassName,
}: AdminNavbarProps) {
  const router = useRouter();

  const renderLeftContent = () => {
    if (leftContent !== undefined) {
      return leftContent;
    }

    if (showBackButton && !withoutLeftContent) {
      return (
        <button
          onClick={onBack ?? (() => router.back())}
          className="flex h-6 w-6 items-center justify-center"
          aria-label="Back"
        >
          <IoArrowBackSharp className="text-2xl" />
        </button>
      );
    }

    return withoutLeftContent ? null : <div className="h-6 w-6" />;
  };

  const renderRightContent = () => {
    if (rightContent !== undefined) {
      return rightContent;
    }

    if (rightIcon) {
      return (
        <button
          onClick={onRightClick}
          className="flex h-6 w-6 items-center justify-center"
          aria-label="Action"
        >
          {rightIcon}
        </button>
      );
    }

    return <div className="h-6 w-6" />;
  };

  return (
    <nav className="sticky top-0 z-50 w-full p-4 backdrop-blur-3xl">
      <div className="grid grid-cols-[max-content_1fr_max-content] items-center gap-4">
        {renderLeftContent()}
        <h1 className={cn("text-center text-base font-bold", titleClassName)}>
          {title}
        </h1>
        {renderRightContent()}
      </div>
    </nav>
  );
}
