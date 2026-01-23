"use client";

import { getProviders, signIn, ClientSafeProvider } from "next-auth/react";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { GalleryVerticalEnd } from "lucide-react";


export default function Login() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [providers, setProviders] = useState<Record<string, ClientSafeProvider> | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    getProviders()
      .then((data) => {
        console.log("Providers carregados:", data);
        setProviders(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro ao carregar providers:", err);
        setLoading(false);
      });

    // Verificar se veio da página de registro
    if (searchParams.get("registered") === "true") {
      setSuccess("Conta criada com sucesso! Você já pode fazer login.");
    }
  }, [searchParams]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email ou senha incorretos");
      } else {
        // Aguardar um pouco para garantir que a sessão foi persistida
        await new Promise(resolve => setTimeout(resolve, 100));
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError("Erro ao fazer login. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = () => {
    const googleProvider = providers?.google;
    if (googleProvider) {
      signIn(googleProvider.id, { callbackUrl: "/" });
    }
  };

  const googleProvider = providers?.google;

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="bg-muted flex flex-col gap-4 p-6 md:p-10">
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm
              onSubmit={handleEmailSignIn}
              email={email}
              onEmailChange={setEmail}
              password={password}
              onPasswordChange={setPassword}
              error={error}
              success={success}
              isSubmitting={isSubmitting}
              loading={loading}
              googleProvider={googleProvider}
              onGoogleSignIn={handleGoogleSignIn}
            />
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <img
          src="/placeholder.svg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  )

  
}
