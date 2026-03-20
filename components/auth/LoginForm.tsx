"use client";

import { login } from '@/actions/login';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTheme } from '@/contexts/ThemeContext';
import { LoginFormData, LoginSchema } from '@/schemas/auth/loginSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleQuestionMark, Eye, EyeOff } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

export function LoginForm() {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [shouldRedirect, setShouldRedirect] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const { currentPalette } = useTheme();

    const form = useForm<LoginFormData>({
        resolver: zodResolver(LoginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    // Detectar si la sesión expiró (solo mostrar una vez por sesión)
    useEffect(() => {
        const isExpired = searchParams.get('expired');
        const hasShownExpiredMessage = localStorage.getItem('login_expired_shown');
        
        if (isExpired === 'true' && !hasShownExpiredMessage) {
            localStorage.setItem('login_expired_shown', 'true');
            toast.error("Sesión expirada", {
                description: "Tu sesión ha expirado por inactividad. Por favor, inicia sesión nuevamente.",
                duration: Infinity,
            });
            
            // Limpiar el parámetro de la URL sin recargar
            const url = new URL(window.location.href);
            url.searchParams.delete('expired');
            window.history.replaceState({}, '', url.toString());
        }
    }, [searchParams]);

    useEffect(() => {
        if (shouldRedirect) {
            const timer = setTimeout(() => {
                router.push('/');
                router.refresh();
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, [shouldRedirect, router]);

    const onSubmit = (values: LoginFormData) => {
        setError('');
        setSuccess('');
        setShouldRedirect(false);

        startTransition(async () => {
            try {
                const result = await login(values);

                if (result?.error) {
                    setError(result.error);
                } else if (result?.success) {
                    setSuccess('Iniciando sesión');
                    setShouldRedirect(true);
                    
                    // Limpiar el flag de mensaje expirado al hacer login exitoso
                    localStorage.removeItem('login_expired_shown');

                    setTimeout(() => {
                        window.location.href = '/';
                    }, 2000);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
            }
        });
    };


    const getButtonStyle = () => {
        if (currentPalette.id === 'original') {
            return 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] hover:from-[var(--primary)]/90 hover:to-[var(--secondary)]/90';
        }
        return 'bg-primary hover:bg-primary/90';
    };

    const buttonStyle = getButtonStyle();

    return (
        <div className="w-full max-w-md">
            <div className="hidden md:block text-center mb-8 lg:mb-12">
                <h1 className="text-2xl lg:text-3xl font-bold text-card-foreground mb-2 lg:mb-3">Iniciar Sesión</h1>
                <p className="text-muted-foreground text-sm lg:text-base">Ingresa a tu cuenta de SIR-LITE</p>
            </div>

            <div className="md:hidden text-center mb-8">
                <h1 className="text-2xl font-bold text-card-foreground mb-2">Bienvenido</h1>
                <p className="text-muted-foreground text-sm">Ingresa a tu cuenta</p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-6">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="flex text-sm font-medium text-card-foreground mb-2 space-y-1">
                                    <p>
                                        Email o Usuario
                                    </p>
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <CircleQuestionMark
                                                className='size-4 text-gray-500'
                                            />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>
                                                Usa tu email registrado o nombre de usuario asignado por el administrador.
                                            </p>
                                        </TooltipContent>
                                    </Tooltip>
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        {...field}
                                        type="email"
                                        disabled={isPending}
                                        placeholder="Ingresa tu email"
                                        className="h-12 md:h-14 px-4 text-base border-border rounded-lg md:rounded-xl focus:border-primary focus:ring-primary transition-colors"
                                    />
                                </FormControl>
                                <FormMessage className="text-xs text-destructive mt-1" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="block text-sm font-medium text-card-foreground mb-2">
                                    Contraseña
                                </FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <Input
                                            {...field}
                                            type={showPassword ? "text" : "password"}
                                            disabled={isPending}
                                            placeholder="Ingresa tu contraseña"
                                            className="h-12 md:h-14 px-4 pr-10 text-base border-border rounded-lg md:rounded-xl focus:border-primary focus:ring-primary transition-colors"
                                        />
                                        <button
                                            type="button"
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-card-foreground transition-colors"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-5 w-5" />
                                            ) : (
                                                <Eye className="h-5 w-5" />
                                            )}
                                        </button>
                                    </div>
                                </FormControl>
                                <FormMessage className="text-xs text-destructive mt-1" />
                            </FormItem>
                        )}
                    />

                    {success && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3 md:p-4">
                            <p className="text-green-600 text-sm text-center">✅ {success}</p>
                        </div>
                    )}

                    {error && (
                        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 md:p-4">
                            <p className="text-destructive text-sm text-center">{error}</p>
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={isPending || shouldRedirect}
                        className={`w-full h-12 md:h-14 text-sm md:text-base font-semibold text-white rounded-lg md:rounded-xl transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${buttonStyle}`}
                    >
                        {isPending || shouldRedirect ? (
                            <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-4 w-4 md:h-5 md:w-5 border-b-2 border-white mr-2"></div>
                                <span className="text-sm md:text-base">
                                    {shouldRedirect ? 'Redirigiendo...' : 'Iniciando sesión...'}
                                </span>
                            </div>
                        ) : (
                            'Ingresar'
                        )}
                    </Button>
                </form>
            </Form>

            <div className="text-center mt-8 md:mt-10 lg:mt-12">
                <p className="text-xs text-muted-foreground">
                    © {new Date().getFullYear()} MIGOB. Todos los derechos reservados.
                </p>
            </div>
        </div>
    );
}