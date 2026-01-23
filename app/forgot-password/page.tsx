"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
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
import { Spinner } from "@/components/ui/spinner";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

      const response = await fetch(`${apiUrl}/auth/passwords/reset-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage =
          errorData.errors?.[0] ||
          errorData.message ||
          "Erro ao enviar email de recuperação. Verifique o email informado.";
        setError(errorMessage);
        setIsSubmitting(false);
        return;
      }

      setIsSubmitted(true);
    } catch (err) {
      console.error("Erro ao enviar email de recuperação:", err);
      setError(
        "Erro ao conectar com o servidor. Verifique se a API está rodando."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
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
                  <CardTitle className="text-xl">Email enviado!</CardTitle>
                  <CardDescription>
                    Enviamos um link de recuperação de senha para{" "}
                    <span className="font-medium text-foreground">
                      {email}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Field>
                    <Button asChild className="w-full">
                      <Link href="/login">Voltar para login</Link>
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

  return (
    <div className="bg-muted flex min-h-svh flex-col gap-4 p-6 md:p-10">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <div className="flex flex-col gap-6">
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Esqueceu a senha?</CardTitle>
                <CardDescription>
                  Digite seu email e enviaremos um link para redefinir sua
                  senha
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
                      <FieldLabel htmlFor="email">Email</FieldLabel>
                      <Input
                        id="email"
                        type="email"
                        placeholder="m@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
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
                            Enviando...
                          </>
                        ) : (
                          "Enviar link de recuperação"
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
            <FieldDescription className="px-6 text-center">
              Lembrou a senha?{" "}
              <Link
                href="/login"
                className="underline underline-offset-4"
              >
                Fazer login
              </Link>
            </FieldDescription>
          </div>
        </div>
      </div>
    </div>
  );
}
