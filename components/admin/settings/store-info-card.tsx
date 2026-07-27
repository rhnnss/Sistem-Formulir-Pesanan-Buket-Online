import Image from "next/image";
import { useState } from "react";
import { RiPencilFill } from "react-icons/ri";

type StoreInfoCardProps = {
  storeName: string;
  logoUrl: string;
  onEdit?: () => void;
};

export function StoreInfoCard({
  storeName,
  logoUrl,
  onEdit,
}: StoreInfoCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="flex cursor-pointer items-center justify-between gap-6 rounded-3xl bg-white px-3 py-4.5 transition-colors hover:opacity-80"
      onClick={onEdit}
    >
      <div className="flex items-center gap-3">
        {imgError || !logoUrl ? (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-200">
            <span className="text-lg font-bold text-gray-500">
              {storeName.charAt(0).toUpperCase()}
            </span>
          </div>
        ) : (
          <Image
            width={42}
            height={42}
            src={logoUrl}
            alt={`${storeName} logo`}
            className="rounded-lg object-cover"
            onError={() => setImgError(true)}
            unoptimized={logoUrl.startsWith("http")}
          />
        )}
        <span className="text-[18px] leading-6 font-bold text-gray-700">
          {storeName}
        </span>
      </div>
      <RiPencilFill className="text-2xl text-gray-400" />
    </div>
  );
}
