"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Lock } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface ResetPasswordResponse {
  data?: string;
  errors: string[] | null;
}

export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Token inválido. Por favor, use o link enviado por email.");
      return;
    }

    if (newPassword.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      
      const response = await fetch(`${apiUrl}/auth/passwords/reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: token,
          newPassword: newPassword,
        }),
      });

      // Status 204 (No Content) é sucesso
      if (response.status === 204 || response.ok) {
        setIsSuccess(true);
        // Redireciona para login após 3 segundos
        setTimeout(() => {
          router.push("/login");
        }, 3000);
        return;
      }

      // Se não for sucesso, tenta ler a mensagem de erro
      try {
        const data: ResetPasswordResponse = await response.json();
        setError(
          data.errors?.[0] || 
          "Erro ao redefinir senha. O token pode ter expirado ou ser inválido."
        );
      } catch {
        // Se não conseguir parsear JSON, usa mensagem genérica
        setError("Erro ao redefinir senha. O token pode ter expirado ou ser inválido.");
      }
      
      setIsSubmitting(false);
    } catch (err) {
      console.error("Erro ao redefinir senha:", err);
      setError("Erro ao conectar com o servidor. Tente novamente mais tarde.");
      setIsSubmitting(false);
    }
  };

  // Se não tiver token, mostra erro
  if (!token) {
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
                  <CardTitle className="text-xl">Link inválido</CardTitle>
                  <CardDescription>
                    O link de redefinição de senha é inválido ou expirou. 
                    Por favor, solicite um novo link.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3">
                    <Field>
                      <Button asChild className="w-full">
                        <Link href="/forgot-password">Solicitar novo link</Link>
                      </Button>
                    </Field>
                    <Field>
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/login">Voltar para login</Link>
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

  // Página de sucesso
  if (isSuccess) {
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
                  <CardTitle className="text-xl">Senha redefinida com sucesso!</CardTitle>
                  <CardDescription>
                    Sua senha foi alterada com sucesso. Você será redirecionado para a página de login.
                  </CardDescription>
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

  // Formulário de redefinição de senha
  return (
    <div className="bg-muted flex min-h-svh flex-col gap-4 p-6 md:p-10">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                  <Lock className="size-6" />
                </div>
                <CardTitle className="text-xl">Redefinir senha</CardTitle>
                <CardDescription>
                  Digite sua nova senha abaixo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit}>
                  <FieldGroup>
                    {error && (
                      <Field>
                        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/50 dark:text-red-400">
                          {error}
                        </div>
                      </Field>
                    )}
                    <Field>
                      <FieldLabel htmlFor="newPassword">Nova senha</FieldLabel>
                      <Input
                        id="newPassword"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={6}
                        placeholder="••••••••"
                      />
                      <FieldDescription>
                        Mínimo de 6 caracteres
                      </FieldDescription>
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="confirmPassword">Confirmar nova senha</FieldLabel>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                        placeholder="••••••••"
                      />
                    </Field>
                    <Field>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full"
                      >
                        {isSubmitting ? (
                          <>
                            <Spinner className="mr-2" />
                            Redefinindo senha...
                          </>
                        ) : (
                          "Redefinir senha"
                        )}
                      </Button>
                      <FieldDescription className="text-center">
                        <Link
                          href="/login"
                          className="underline underline-offset-4"
                        >
                          ← Voltar para login
                        </Link>
                      </FieldDescription>
                    </Field>
                  </FieldGroup>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
