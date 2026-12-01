import { ArrowLeft, UserRoundX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Usuário não encontrado | odontoPRO",
  robots: { index: false },
};

export default function UserNotFoundPage() {
  return (
    <main className="grid min-h-svh flex-1 place-items-center bg-emerald-50 px-4 py-12 text-zinc-900 sm:px-6">
      <section
        aria-labelledby="user-not-found-title"
        className="w-full max-w-lg rounded-3xl border border-emerald-100 bg-white px-6 py-10 text-center shadow-sm sm:p-12"
      >
        <div className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl bg-emerald-100 text-emerald-800">
          <UserRoundX className="size-7" aria-hidden="true" />
        </div>
        <h1 id="user-not-found-title" className="text-3xl font-bold tracking-tight">
          Usuário não encontrado
        </h1>
        <p className="mx-auto mt-3 max-w-xs leading-relaxed text-zinc-600">
          Não encontramos o profissional vinculado a este link. Confira o endereço da agenda que você recebeu.
        </p>
        <Link
          href="/"
          className={buttonVariants({
            className: "mt-8 min-h-11 gap-2 rounded-xl bg-emerald-800 px-5 text-white hover:bg-emerald-900 focus-visible:ring-emerald-700",
          })}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao início
        </Link>
      </section>
    </main>
  );
}
