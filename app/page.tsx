"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import LogoutButton from "./components/LogoutButton";
import { Spinner } from "@/components/ui/spinner";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <Spinner className="mb-4 mx-auto" style={{ color: "var(--primary)" }} />
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated" || !session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Olá, {session.user?.name || "Usuário"}!
              </h1>
              <p className="text-sm text-gray-600">{session.user?.email}</p>
            </div>
            <LogoutButton />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Bem-vindo ao seu painel
          </h2>
          <p className="text-gray-600">
            Você está logado com sucesso! Seu plano atual é:{" "}
            <span className="font-semibold">
              {(session.user as any)?.planType || "FREE"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
