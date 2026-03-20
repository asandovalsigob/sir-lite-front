import Image from "next/image";
import { LoginForm } from "@/components/auth/LoginForm";
import { LoginThemeProvider } from "./ThemeProviderWrapper";
import { ThemeStyles } from "./ThemeStyles";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <LoginThemeProvider>
      <ThemeStyles />
      <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-6">
        <div className="w-full max-w-5xl md:h-[650px] flex flex-col md:flex-row rounded-2xl overflow-hidden shadow-2xl border border-border">
          
          {/* Panel izquierdo (solo desktop) - Con soporte para degradado */}
          <div className="hidden md:flex md:w-1/2 relative login-side-panel">
            <div className="absolute inset-0 bg-black/10"></div>
            
            <div className="relative z-10 flex flex-col items-center justify-center w-full h-full p-6 lg:p-10 text-sidebar-foreground">
              <div className="mb-6 lg:mb-8">
                <Image
                  src="/migob6.png"
                  alt="SIR-LITE"
                  width={160}
                  height={160}
                  className="mx-auto"
                  priority
                />
              </div>
              
              <div className="text-center">
                <h1 className="text-2xl lg:text-3xl font-bold mb-3 lg:mb-4">SIR-LITE</h1>
                <p className="text-sidebar-foreground/80 text-sm lg:text-base">Sistema Integral de Recaudación</p>
              </div>
            </div>
          </div>

          {/* Header móvil - Con soporte para degradado */}
          <div className="md:hidden flex justify-center py-6 login-mobile-header">
            <div className="flex items-center">
              <div className="w-10 h-10 mr-3">
                <Image
                  src="/migob6.png"
                  alt="SIR-LITE"
                  width={40}
                  height={40}
                />
              </div>
              <span className="text-xl font-bold text-sidebar-foreground">SIR-LITE</span>
            </div>
          </div>

          {/* Panel derecho (formulario) */}
          <div className="w-full md:w-1/2 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-background">
            <Suspense fallback={
              <div className="w-full max-w-md animate-pulse">
                <div className="hidden md:block text-center mb-8 lg:mb-12">
                  <div className="h-10 bg-gray-200 rounded mb-2 w-3/4 mx-auto"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                </div>
                <div className="space-y-4">
                  <div className="h-12 bg-gray-200 rounded"></div>
                  <div className="h-12 bg-gray-200 rounded"></div>
                  <div className="h-12 bg-gray-200 rounded"></div>
                </div>
              </div>
            }>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
    </LoginThemeProvider>
  );
}