"use client";

import { ReactNode } from "react";

import { Button } from "@/components/button";

interface ButtonConfig {
  label: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  color?: "primary" | "secondary" | "success" | "danger" | "warning";
  variant?: "solid" | "bordered" | "light" | "flat";
  isLoading?: boolean;
  isDisabled?: boolean;
  startContent?: ReactNode;
  endContent?: ReactNode;
}

interface BottomActionButtonsProps {
  primaryButton: ButtonConfig;
  secondaryButton?: ButtonConfig;
  className?: string;
}

export const BottomActionButtons = ({
  primaryButton,
  secondaryButton,
  className = "",
}: BottomActionButtonsProps) => {
  const hasSecondaryButton = !!secondaryButton;

  const content = (
    <>
      {hasSecondaryButton ? (
        <div className="flex gap-3">
          <Button
            type={secondaryButton.type || "button"}
            color={secondaryButton.color || "default"}
            variant={secondaryButton.variant || "bordered"}
            size="lg"
            fullWidth
            onClick={secondaryButton.onClick}
            isLoading={secondaryButton.isLoading}
            isDisabled={secondaryButton.isDisabled}
            startContent={secondaryButton.startContent}
            endContent={secondaryButton.endContent}
            className="h-12"
          >
            {secondaryButton.label}
          </Button>

          <Button
            type={primaryButton.type || "button"}
            color={primaryButton.color || "primary"}
            variant={primaryButton.variant || "solid"}
            size="lg"
            fullWidth
            onClick={primaryButton.onClick}
            isLoading={primaryButton.isLoading}
            isDisabled={primaryButton.isDisabled}
            startContent={primaryButton.startContent}
            endContent={primaryButton.endContent}
            className="h-12"
          >
            {primaryButton.label}
          </Button>
        </div>
      ) : (
        // Single button - full width
        <Button
          type={primaryButton.type || "button"}
          color={primaryButton.color || "primary"}
          variant={primaryButton.variant || "solid"}
          size="lg"
          fullWidth
          onClick={primaryButton.onClick}
          isLoading={primaryButton.isLoading}
          isDisabled={primaryButton.isDisabled}
          startContent={primaryButton.startContent}
          endContent={primaryButton.endContent}
          className="h-12"
        >
          {primaryButton.label}
        </Button>
      )}
    </>
  );

  return (
    <div
      className={`fixed right-0 bottom-0 left-0 z-50 border-t border-gray-100 bg-white px-4 py-3 shadow-lg ${className}`}
    >
      {content}
    </div>
  );
};
