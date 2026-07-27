import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Berikan Rating - Bouquet Super App",
  description: "Berikan rating untuk pesanan buket Anda",
};

export default function RatingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen w-full flex-col bg-zinc-50/50">
      {children}
    </div>
  );
}
