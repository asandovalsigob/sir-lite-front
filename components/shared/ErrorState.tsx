import { CloudOff } from 'lucide-react';

interface ErrorStateProps {
  message?: string;
  title?: string;
}

export function ErrorState({
  message = "No se pudieron cargar los datos",
  title = "Ups, algo no salió bien"
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="relative">
        {/* Decorative background circles */}
        <div className="absolute -top-8 -left-8 w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full opacity-20 blur-xl"></div>
        <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-gradient-to-br from-pink-100 to-orange-100 rounded-full opacity-30 blur-lg"></div>
        
        <div className="relative bg-white/80 backdrop-blur-sm border border-stone-200/50 rounded-2xl p-10 max-w-md shadow-lg shadow-stone-200/20">
          {/* Icon container with gradient background */}
          <div className="relative bg-gradient-to-br from-slate-50 to-stone-100 rounded-2xl p-6 w-fit mx-auto mb-6 shadow-inner">
            <CloudOff className="w-10 h-10 text-stone-500" />
          </div>
          
          <h3 className="text-xl font-bold text-stone-800 mb-3 tracking-tight">
            {title}
          </h3>
          
          <p className="text-stone-600 text-sm leading-relaxed max-w-xs mx-auto">
            {message}
          </p>
          
          {/* Subtle bottom accent */}
          <div className="mt-6 h-1 w-16 bg-gradient-to-r from-stone-200 via-stone-300 to-stone-200 rounded-full mx-auto opacity-50"></div>
        </div>
      </div>
    </div>
  );
}