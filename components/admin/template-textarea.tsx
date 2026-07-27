"use client";

import React, { useRef, useEffect } from "react";

interface TemplateTextareaProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  minRows?: number;
}

export function TemplateTextarea({
  value,
  onValueChange,
  placeholder,
  minRows = 3,
}: TemplateTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const highlightText = (text: string) => {
    if (!text) return "";

    // Escape HTML characters to prevent XSS and rendering issues
    let highlighted = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Highlight variables starting with #
    highlighted = highlighted.replace(
      /(#[a-zA-Z0-9-]+)/g,
      `<span class="text-primary font-semibold">$1</span>`,
    );

    // Add a trailing newline to avoid scrolling mismatch when ending with a newline
    return highlighted + (highlighted.endsWith("\n") ? "\n" : "");
  };

  const handleScroll = () => {
    if (textareaRef.current && backdropRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  useEffect(() => {
    handleScroll();
  }, [value]);

  return (
    <div className="border-default-200 bg-default-100 focus-within:border-primary relative w-full rounded-xl border-2 transition-all focus-within:bg-white">
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="text-default-900 pointer-events-none absolute inset-0 overflow-auto px-3 py-2 text-sm break-words whitespace-pre-wrap"
        style={{
          fontFamily: "inherit",
          lineHeight: "1.5",
        }}
        dangerouslySetInnerHTML={{ __html: highlightText(value) }}
      />
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onScroll={handleScroll}
        placeholder={placeholder}
        rows={minRows}
        className="caret-default-900 placeholder:text-default-400 relative block w-full resize-none bg-transparent px-3 py-2 text-sm text-transparent outline-none"
        style={{
          fontFamily: "inherit",
          lineHeight: "1.5",
        }}
      />
    </div>
  );
}
