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
}
