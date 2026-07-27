"use client";

import { Link } from "@heroui/link";
import { button as buttonStyles } from "@heroui/theme";

import { title, subtitle } from "@/components/primitives";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 py-8 md:py-10">
      <header className="inline-block max-w-2xl justify-center text-center">
        <h1 className={title()}>
          <span>Bouquet&nbsp;</span>
          <span className={title({ color: "violet" })}>Super App&nbsp;</span>
        </h1>
        <p className={title()}>untuk Seller & Customer</p>
        <p className={subtitle({ class: "mt-4" })}>
          Platform order buket online dengan form generator untuk seller
        </p>
      </header>

      <nav className="flex gap-4" aria-label="Main navigation">
        <Link
          className={buttonStyles({
            color: "primary",
            radius: "full",
          })}
          href="/demo-toko"
        >
          Pesan Buket
        </Link>
        <Link
          className={buttonStyles({
            variant: "bordered",
            radius: "full",
          })}
          href="/admin"
        >
          Login Seller
        </Link>
      </nav>
    </main>
  );
}
