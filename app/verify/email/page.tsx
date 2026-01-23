"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Mail } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription } from "@/components/ui/field";

interface VerificationResponse {
  data: string;
  errors: string[] | null;
}

export default function VerifyEmail() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  
  const [isVerifying, setIsVerifying] = useState(!!token);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    // Se tiver token na URL, processa a verificação automaticamente
    if (token) {
      verifyEmail();
    }
  }, [token]);

  const verifyEmail = async () => {
    if (!token) return;

    setIsVerifying(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      
      const response = await fetch(
        `${apiUrl}/auth/verification/account?token=${encodeURIComponent(token)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data: VerificationResponse = await response.json();

      if (response.ok && !data.errors) {
        setIsVerified(true);
        setMessage(data.data);
      } else {
        setError(
          data.errors?.[0] || 
          "Erro ao verificar email. O link pode ter expirado ou ser inválido."
        );
      }
    } catch (err) {
      console.error("Erro ao verificar email:", err);
      setError("Erro ao conectar com o servidor. Tente novamente mais tarde.");
    } finally {
      setIsVerifying(false);
    }
  };

  // Página de verificação de sucesso
  if (isVerified && message) {
    return (
      <div className="bg-muted flex min-h-svh flex-col gap-4 p-6 md:p-10">
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader className="text-center">
                  <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-950/50 dark:text-green-400">
                    <CheckCircle2 className="size-6" />
                  </div>
                  <CardTitle className="text-xl">Email verificado!</CardTitle>
                  <CardDescription>{message}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Field>
                    <Button asChild className="w-full">
                      <Link href="/login">Ir para login</Link>
                    </Button>
                  </Field>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Página de erro na verificação
  if (error && !isVerifying) {
    return (
      <div className="bg-muted flex min-h-svh flex-col gap-4 p-6 md:p-10">
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader className="text-center">
                  <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/50 dark:text-red-400">
                    <XCircle className="size-6" />
                  </div>
                  <CardTitle className="text-xl">Erro na verificação</CardTitle>
                  <CardDescription className="text-destructive">
                    {error}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3">
                    <Field>
                      <Button asChild className="w-full">
                        <Link href="/login">Voltar para login</Link>
                      </Button>
                    </Field>
                    <Field>
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/register">Criar nova conta</Link>
                      </Button>
                    </Field>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Página de loading durante verificação
  if (isVerifying) {
    return (
      <div className="bg-muted flex min-h-svh flex-col gap-4 p-6 md:p-10">
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader className="text-center">
                  <div className="mx-auto mb-2 flex size-12 items-center justify-center">
                    <Spinner />
                  </div>
                  <CardTitle className="text-xl">Verificando email...</CardTitle>
                  <CardDescription>
                    Aguarde enquanto verificamos sua conta.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Página padrão (quando não há token - após registro)
  return (
    <div className="bg-muted flex min-h-svh flex-col gap-4 p-6 md:p-10">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                  <Mail className="size-6" />
                </div>
                <CardTitle className="text-xl">Verifique seu email</CardTitle>
                <CardDescription>
                  Enviamos um link de verificação para{" "}
                  <span className="font-medium text-foreground">
                    {email || "seu email"}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Field>
                  <Button asChild className="w-full">
                    <Link href="/login">Voltar para login</Link>
                  </Button>
                  <FieldDescription className="text-center">
                    Não recebeu o email? Verifique sua caixa de spam ou{" "}
                    <Link
                      href="/register"
                      className="underline underline-offset-4"
                    >
                      tente criar uma conta novamente
                    </Link>
                  </FieldDescription>
                </Field>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
