import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  refresh_expires_in: number;
  user: {
    name: string;
    email: string;
    planType: string;
  };
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
          
          const response = await fetch(`${apiUrl}/auth/sessions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          if (!response.ok) {
            return null;
          }

          const data: AuthResponse = await response.json();

          // Retornar os dados do usuário junto com os tokens
          return {
            id: data.user.email,
            email: data.user.email,
            name: data.user.name,
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
            tokenType: data.token_type,
            expiresIn: data.expires_in,
            refreshExpiresIn: data.refresh_expires_in,
            planType: data.user.planType,
          };
        } catch (error) {
          console.error("Erro ao fazer login:", error);
          return null;
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "openid email profile",
        },
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    signOut: "/login",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      // Se já tiver accessToken, retorna o token (evita reprocessar)
      if (token.accessToken) {
        return token;
      }

      // Se for login com Google OAuth
      if (account?.provider === "google" && account.id_token) {
        console.log("Processando login Google OAuth, chamando API do backend...");
        
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
          
          console.log("Enviando idToken para backend:", {
            url: `${apiUrl}/auth/sessions/oauth/google`,
            hasIdToken: !!account.id_token,
            idTokenLength: account.id_token?.length,
          });
          
          // Chamar API do backend com o idToken do Google
          const response = await fetch(`${apiUrl}/auth/sessions/oauth/google`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              idToken: account.id_token,
            }),
          });

          const responseText = await response.text();
          console.log("Resposta do backend:", {
            status: response.status,
            statusText: response.statusText,
            body: responseText.substring(0, 200), // Primeiros 200 caracteres
          });

          if (response.ok) {
            const data: AuthResponse = JSON.parse(responseText);

            // Preencher token APENAS com dados do backend (ignorar dados do Google)
            token.id = data.user.email;
            token.email = data.user.email;
            token.name = data.user.name;
            token.accessToken = data.access_token;
            token.refreshToken = data.refresh_token;
            token.tokenType = data.token_type;
            token.expiresIn = data.expires_in;
            token.refreshExpiresIn = data.refresh_expires_in;
            token.planType = data.user.planType;
            token.accessTokenExpires = Date.now() + (data.expires_in * 1000);
            
            console.log("Token preenchido com dados do backend:", {
              email: token.email,
              name: token.name,
              hasAccessToken: !!token.accessToken,
            });
          } else {
            let errorMessage = "Falha ao autenticar com Google. Tente novamente.";
            try {
              const errorData = JSON.parse(responseText);
              errorMessage = errorData.errors?.[0] || errorData.message || errorMessage;
            } catch {
              errorMessage = responseText || errorMessage;
            }
            
            console.error("Erro ao fazer login OAuth com backend:", {
              status: response.status,
              statusText: response.statusText,
              error: errorMessage,
            });
            
            // Lança erro para impedir a autenticação
            throw new Error(errorMessage);
          }
        } catch (error) {
          console.error("Erro ao fazer login OAuth:", error);
          // Lança erro para impedir a autenticação
          if (error instanceof Error) {
            throw error;
          }
          throw new Error("Erro ao conectar com o servidor de autenticação.");
        }
      }
      
      // Se for login com credenciais (email/senha) - só processa se não for Google
      if (user && account?.provider !== "google") {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        // Armazenar tokens e informações adicionais
        token.accessToken = (user as any).accessToken;
        token.refreshToken = (user as any).refreshToken;
        token.tokenType = (user as any).tokenType;
        token.expiresIn = (user as any).expiresIn;
        token.refreshExpiresIn = (user as any).refreshExpiresIn;
        token.planType = (user as any).planType;
        token.accessTokenExpires = Date.now() + ((user as any).expiresIn * 1000);
      }
      
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        // Usar APENAS os dados do token (que vêm do backend)
        // Não usar dados do Google diretamente
        (session.user as any).id = (token.id as string) || session.user.email || "";
        session.user.name = (token.name as string) || session.user.name || "";
        session.user.email = (token.email as string) || session.user.email || "";
        
        // Remover imagem do Google se existir
        if (session.user.image) {
          delete session.user.image;
        }
        
        // Adicionar dados customizados do backend
        (session.user as any).planType = token.planType;
        (session as any).accessToken = token.accessToken;
        (session as any).refreshToken = token.refreshToken;
        (session as any).tokenType = token.tokenType;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
