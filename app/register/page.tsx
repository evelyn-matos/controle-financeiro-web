"use client";

import { useState } from "react";
import Link from "next/link";
import { SignupForm } from "@/components/signup-form";
import { GalleryVerticalEnd } from "lucide-react";

interface RegisterResponse {
  data: {
    name: string;
    email: string;
    phoneNumber?: string;
    planType: string;
    verificationStatus: string;
  };
  errors: string[] | null;
}

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("As senhas não coincidem");
      return;
    }

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      
      const response = await fetch(`${apiUrl}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          ...(phoneNumber && { phoneNumber }),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = 
          errorData.errors?.[0] || 
          errorData.message || 
          `Erro ao criar conta: ${response.status} ${response.statusText}`;
        setError(errorMessage);
        setIsSubmitting(false);
        return;
      }

      const data: RegisterResponse = await response.json();
      
      // Registro bem-sucedido - redireciona para página de verificação de email
      window.location.href = `/verify/email?email=${encodeURIComponent(email)}`;
    } catch (err) {
      console.error("Erro ao criar conta:", err);
      setError("Erro ao conectar com o servidor. Tente novamente mais tarde.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        
        <SignupForm 
          handleSubmit={handleSubmit}
          name={name}
          setName={setName}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          phoneNumber={phoneNumber}
          setPhoneNumber={setPhoneNumber}
          error={error}
          isSubmitting={isSubmitting} />
      </div>
    </div>
  );





    // <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
    //   <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
    //     <h1 className="mb-2 text-center text-3xl font-bold text-gray-800">
    //       Criar uma conta
    //     </h1>
    //     <p className="mb-8 text-center text-sm text-gray-600">
    //       Preencha os dados para criar sua conta
    //     </p>

    //     <form onSubmit={handleSubmit} className="space-y-4">
    //       <div>
    //         <label
    //           htmlFor="name"
    //           className="block text-sm font-medium text-gray-700"
    //         >
    //           Nome completo
    //         </label>
    //         <input
    //           id="name"
    //           type="text"
    //           value={name}
    //           onChange={(e) => setName(e.target.value)}
    //           required
    //           className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
    //           placeholder="Seu nome"
    //         />
    //       </div>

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
    //           minLength={6}
    //           className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
    //           placeholder="••••••••"
    //         />
    //         <p className="mt-1 text-xs text-gray-500">
    //           Mínimo de 6 caracteres
    //         </p>
    //       </div>

    //       <div>
    //         <label
    //           htmlFor="confirmPassword"
    //           className="block text-sm font-medium text-gray-700"
    //         >
    //           Confirmar senha
    //         </label>
    //         <input
    //           id="confirmPassword"
    //           type="password"
    //           value={confirmPassword}
    //           onChange={(e) => setConfirmPassword(e.target.value)}
    //           required
    //           minLength={6}
    //           className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
    //           placeholder="••••••••"
    //         />
    //       </div>

    //       <div>
    //         <label
    //           htmlFor="phoneNumber"
    //           className="block text-sm font-medium text-gray-700"
    //         >
    //           Telefone <span className="text-gray-400">(opcional)</span>
    //         </label>
    //         <input
    //           id="phoneNumber"
    //           type="tel"
    //           value={phoneNumber}
    //           onChange={(e) => setPhoneNumber(e.target.value)}
    //           className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
    //           placeholder="27992342441"
    //         />
    //       </div>

    //       {error && (
    //         <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
    //           {error}
    //         </div>
    //       )}

    //       <button
    //         type="submit"
    //         disabled={isSubmitting}
    //         className="w-full rounded-md bg-blue-600 px-4 py-3 font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    //       >
    //         {isSubmitting ? "Criando conta..." : "Criar conta"}
    //       </button>
    //     </form>

    //     <div className="mt-6 text-center text-sm">
    //       <span className="text-gray-600">Já tem uma conta? </span>
    //       <Link
    //         href="/login"
    //         className="font-medium text-blue-600 hover:text-blue-500"
    //       >
    //         Entrar
    //       </Link>
    //     </div>
    //   </div>
    // </div>
  
}
