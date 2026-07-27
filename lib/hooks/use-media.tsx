import { useQuery } from "@tanstack/react-query";

import { createClient } from "../supabase/client";

export const useGetSignedUrl = (
  params: { bucket?: string; file_path: string } = {
    bucket: "order-media",
    file_path: "",
  },
) => {
  const supabase = createClient();

  return useQuery({
    queryKey: ["signed-url", { ...params }],
    queryFn: async () => {
      const { data: signedUrlData, error } = await supabase.storage
        .from(params.bucket ? params.bucket : "order-media")
        .createSignedUrl(params.file_path, 3600);

      if (error || !signedUrlData) {
        throw new Error("Gagal mengambil data pesanan");
      }

      return signedUrlData;
    },
    refetchOnWindowFocus: false,
    retry: 1,
  });
};
