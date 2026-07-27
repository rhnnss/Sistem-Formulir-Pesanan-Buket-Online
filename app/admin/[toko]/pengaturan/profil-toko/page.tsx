import { ProfilTokoContent } from "./profil-toko-content";

export default async function ProfilTokoPage({
  params,
}: {
  params: Promise<{ toko: string }>;
}) {
  const { toko } = await params;
  return <ProfilTokoContent toko={toko} />;
}
