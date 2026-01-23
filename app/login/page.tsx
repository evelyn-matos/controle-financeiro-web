"use client";

import { getProviders, signIn, ClientSafeProvider } from "next-auth/react";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { LoginForm } from "@/components/login-form copy";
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
    // <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
    //   <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
    //     <h1 className="mb-2 text-center text-3xl font-bold text-gray-800">
    //       Entrar
    //     </h1>
    //     <p className="mb-8 text-center text-sm text-gray-600">
    //       Acesse sua conta para continuar
    //     </p>

    //     <form onSubmit={handleEmailSignIn} className="space-y-4">
    //       <div>
    //         <label
    //           htmlFor="email"
    //           className="block text-sm font-medium text-gray-700"
    //         >
    //           Email
    //         </label>
    //         <input
    //           id="email"
    //           type="email"
    //           value={email}
    //           onChange={(e) => setEmail(e.target.value)}
    //           required
    //           className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
    //           placeholder="seu@email.com"
    //         />
    //       </div>

    //       <div>
    //         <label
    //           htmlFor="password"
    //           className="block text-sm font-medium text-gray-700"
    //         >
    //           Senha
    //         </label>
    //         <input
    //           id="password"
    //           type="password"
    //           value={password}
    //           onChange={(e) => setPassword(e.target.value)}
    //           required
    //           className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
    //           placeholder="••••••••"
    //         />
    //       </div>

    //       <div className="flex items-center justify-between">
    //         <div className="flex items-center">
    //           <input
    //             id="remember-me"
    //             name="remember-me"
    //             type="checkbox"
    //             className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
    //           />
    //           <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
    //             Lembrar-me
    //           </label>
    //         </div>

    //         <div className="text-sm">
    //           <Link
    //             href="/forgot-password"
    //             className="font-medium text-blue-600 hover:text-blue-500"
    //           >
    //             Esqueceu a senha?
    //           </Link>
    //         </div>
    //       </div>

    //       {success && (
    //         <div className="rounded-md bg-green-50 p-3 text-sm text-green-600">
    //           {success}
    //         </div>
    //       )}

    //       {error && (
    //         <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
    //           {error}
    //         </div>
    //       )}

    //       <button
    //         type="submit"
    //         disabled={isSubmitting}
    //         className="w-full rounded-md bg-blue-600 px-4 py-3 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center"
    //       >
    //         {isSubmitting ? (
    //           <>
    //             <Spinner className="mr-2" style={{ color: "var(--primary)" }} />
    //             Entrando...
    //           </>
    //         ) : (
    //           "Entrar"
    //         )}
    //       </button>
    //     </form>

    //     {!loading && providers && Object.keys(providers).length > 0 && (
    //       <>
    //         <div className="my-6 flex items-center">
    //           <div className="flex-grow border-t border-gray-300"></div>
    //           <span className="mx-4 flex-shrink text-sm text-gray-500">ou</span>
    //           <div className="flex-grow border-t border-gray-300"></div>
    //         </div>

    //         {googleProvider ? (
    //           <button
    //             onClick={handleGoogleSignIn}
    //             type="button"
    //             className="w-full rounded-md border border-gray-300 bg-white px-4 py-3 font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
    //           >
    //             <div className="flex items-center justify-center">
    //               <svg
    //                 className="mr-2 h-5 w-5"
    //                 viewBox="0 0 24 24"
    //                 fill="currentColor"
    //               >
    //                 <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    //                 <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    //                 <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    //                 <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    //               </svg>
    //               Entrar com Google
    //             </div>
    //           </button>
    //         ) : (
    //           <div className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-600">
    //             Google OAuth não está configurado. Verifique as variáveis de ambiente GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET.
    //           </div>
    //         )}
    //       </>
    //     )}

    //     <div className="mt-6 text-center text-sm">
    //       <span className="text-gray-600">Não tem uma conta? </span>
    //       <Link
    //         href="/register"
    //         className="font-medium text-blue-600 hover:text-blue-500"
    //       >
    //         Criar uma conta
    //       </Link>
    //     </div>
    //   </div>
    // </div>
  
}
