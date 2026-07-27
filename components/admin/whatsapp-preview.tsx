"use client";

import React from "react";
import { IoCheckmarkDone } from "react-icons/io5";

interface WhatsAppPreviewProps {
  text: string;
}

export function WhatsAppPreview({ text }: WhatsAppPreviewProps) {
  const formatPreview = (content: string) => {
    if (!content) return "Pesan belum diisi...";

    return content
      .replace(/#customer-name/g, "Budi")
      .replace(/#order-id/g, "ORD-2024-001")
      .replace(/#toko-name/g, "Florist Cantik")
      .replace(/#order-link/g, "https://bouquet.app/florist-cantik/abcde123");
  };

  const currentTime = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return (
    <div
      className="relative mt-2 w-full max-w-[90%] rounded-xl p-3 shadow-inner"
      style={{
        backgroundImage:
          'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")',
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="relative flex flex-col">
        {/* Chat Bubble Wrapper */}
        <div className="relative inline-block self-start">
          {/* Bubble Tail */}
          <div className="absolute top-0 -left-2 h-4 w-4 overflow-hidden">
            <div className="h-full w-full origin-top-right rotate-45 transform bg-[#E2FFCA]"></div>
          </div>

          {/* Actual Bubble */}
          <div className="relative max-w-full min-w-30 rounded-tr-lg rounded-br-lg rounded-bl-lg bg-[#E2FFCA] px-3 pt-2 pb-1.5 shadow-sm">
            <p className="text-[13px] leading-relaxed wrap-break-word whitespace-pre-wrap text-[#111b21]">
              {formatPreview(text)}
            </p>
            <div className="mt-1 flex items-center justify-end gap-1">
              <span className="text-[10px] text-[#667781]">{currentTime}</span>
              <IoCheckmarkDone className="text-[14px] text-[#53bdeb]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
