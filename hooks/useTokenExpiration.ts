"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useTokenExpiration() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isLoggingOutRef = useRef(false);

  useEffect(() => {
    // Solo verificar si hay una sesión activa y no hay logout en progreso
    if (status !== "authenticated" || !session?.access_token || isLoggingOutRef.current) {
      // Limpiar intervalo si ya no estamos autenticados
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
      return;
    }

    // ⚠️ Si la sesión ya tiene error, NO verificar más
    if (session?.error === "SessionExpired") {
      console.log("⚠️ useTokenExpiration - Sesión ya marcada como expirada");
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
      return;
    }

    const checkTokenExpiration = () => {
      try {
        if (!session.access_token || isLoggingOutRef.current) return;

        const currentTime = Math.floor(Date.now() / 1000);
        const payload = JSON.parse(atob(session.access_token.split(".")[1]));
        
        // Si el token ya expiró, forzar logout
        if (payload.exp && currentTime > payload.exp) {
          if (!isLoggingOutRef.current) {
            console.log("🚨 useTokenExpiration - Token expirado, cerrando sesión");
            isLoggingOutRef.current = true;
            
            // Limpiar intervalo
            if (checkIntervalRef.current) {
              clearInterval(checkIntervalRef.current);
              checkIntervalRef.current = null;
            }
            
            // Notificar expiración de sesión (persistente)
            toast.error("🚨 Sesión expirada", {
              description: "Tu sesión ha expirado por inactividad. Serás redirigido al login.",
              duration: 3000,
            });
            
            setTimeout(() => {
              signOut({
                redirect: false,
              }).then(() => {
                router.replace("/login?expired=true");
              });
            }, 1500);
          }
        }
        
      } catch (error) {
        console.error("❌ Error verificando token:", error);
        if (!isLoggingOutRef.current) {
          isLoggingOutRef.current = true;
          
          if (checkIntervalRef.current) {
            clearInterval(checkIntervalRef.current);
            checkIntervalRef.current = null;
          }
          
          signOut({
            redirect: false,
          }).then(() => {
            router.replace("/login?expired=true");
          });
        }
      }
    };

    // Verificar inmediatamente
    checkTokenExpiration();

    // Configurar verificación cada 60 segundos (reducido de 30 para menos overhead)
    checkIntervalRef.current = setInterval(checkTokenExpiration, 60000);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
    };
  }, [session, status, router]);

  // Reset del flag cuando el estado cambia a unauthenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      isLoggingOutRef.current = false;
    }
  }, [status]);
}