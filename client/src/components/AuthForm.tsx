import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Mail, Lock, User, Eye, EyeOff, AlertCircle } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

interface AuthFormProps {
  onSuccess?: () => void;
}

export default function AuthForm({ onSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      setError('Email y contraseña son requeridos');
      return false;
    }

    if (formData.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Por favor ingresa un email válido');
      return false;
    }

    if (mode === 'register') {
      if (!formData.firstName || !formData.lastName) {
        setError('Nombre y apellido son requeridos');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
        credentials: 'include',
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: mode === 'login' ? '¡Bienvenido!' : '¡Cuenta creada!',
          description: mode === 'login' ? 'Has iniciado sesión exitosamente' : 'Tu cuenta ha sido creada exitosamente',
        });

        // Wait a bit for session cookie to be set, then verify and redirect
        setTimeout(async () => {
          try {
            const userResponse = await fetch('/api/auth/user', {
              credentials: 'include'
            });
            
            if (userResponse.ok) {
              // Session is active, safe to redirect
              if (onSuccess) {
                onSuccess();
              } else {
                window.location.href = '/welcome';
              }
            } else {
              // Session not found, reload to retry
              window.location.reload();
            }
          } catch (err) {
            window.location.reload();
          }
        }, 100);
      } else {
        setError(data.message || 'Ha ocurrido un error');
      }
    } catch (error) {
      console.error('Auth error:', error);
      setError('Ha ocurrido un error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white shadow-xl">
        <CardHeader className="space-y-6">
          {/* Logo */}
          <div className="text-center">
            <img
              src="https://storage.googleapis.com/msgsndr/BAcNNFNCQAcoDFBAm29A/media/68c06068e7a3abbc5428093b.png"
              alt="Wivobe Logo"
              className="h-24 w-auto mx-auto mb-4"
            />
          </div>
          
          <CardTitle className="text-2xl font-bold text-center text-gray-900">
            {mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Google Login Button */}
          <Button
            onClick={handleGoogleLogin}
            variant="outline"
            className="w-full flex items-center justify-center space-x-3 py-3 border-2 hover:bg-gray-50"
            data-testid="button-google-login"
            disabled={isLoading}
          >
            <FcGoogle className="w-5 h-5" />
            <span>Continuar con Google</span>
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">o continúa con email</span>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name fields for registration */}
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Nombre</Label>
                  <div className="relative">
                    <Input
                      id="firstName"
                      name="firstName"
                      type="text"
                      placeholder="Juan"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="pl-10"
                      data-testid="input-firstname"
                      disabled={isLoading}
                      required
                    />
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Apellido</Label>
                  <div className="relative">
                    <Input
                      id="lastName"
                      name="lastName"
                      type="text"
                      placeholder="Pérez"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="pl-10"
                      data-testid="input-lastname"
                      disabled={isLoading}
                      required
                    />
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                </div>
              </div>
            )}

            {/* Email field */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ejemplo@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="pl-10"
                  data-testid="input-email"
                  disabled={isLoading}
                  required
                />
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="********"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="pl-10 pr-10"
                  data-testid="input-password"
                  disabled={isLoading}
                  required
                />
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  data-testid="button-toggle-password"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {mode === 'register' && (
                <p className="text-xs text-gray-500">
                  Mínimo 8 caracteres
                </p>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary/90 text-white py-3"
              data-testid="button-submit"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>{mode === 'login' ? 'Iniciando sesión...' : 'Creando cuenta...'}</span>
                </div>
              ) : (
                mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'
              )}
            </Button>
          </form>

          {/* Toggle between login/register */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
                setFormData({
                  email: formData.email,
                  password: '',
                  firstName: '',
                  lastName: '',
                });
              }}
              className="text-primary hover:underline text-sm"
              data-testid="button-toggle-mode"
              disabled={isLoading}
            >
              {mode === 'login' 
                ? '¿No tienes cuenta? Crear una nueva' 
                : '¿Ya tienes cuenta? Iniciar sesión'
              }
            </button>
          </div>

          {/* Forgot password link (for login mode) */}
          {mode === 'login' && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  toast({
                    title: "Función en desarrollo",
                    description: "La recuperación de contraseña estará disponible próximamente.",
                  });
                }}
                className="text-sm text-gray-500 hover:text-gray-700 hover:underline"
                data-testid="button-forgot-password"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}