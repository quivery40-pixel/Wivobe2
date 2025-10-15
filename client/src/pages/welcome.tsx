import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { CheckCircle, User, Building2, TrendingUp, ArrowRight } from "lucide-react";

export default function WelcomePage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    // Animation delay
    const timer = setTimeout(() => {
      setIsAnimating(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleContinue = () => {
    if (!user?.userType) {
      setLocation('/select-user-type');
    } else if (user.userType === 'owner') {
      setLocation('/owner-dashboard');
    } else {
      setLocation('/investor-dashboard');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className={`w-full max-w-md bg-white shadow-xl transition-all duration-1000 ${isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}>
        <CardContent className="p-8">
          {/* Success Animation */}
          <div className="text-center mb-8">
            <div className="relative">
              <div className={`rounded-full bg-green-100 p-6 mx-auto w-20 h-20 flex items-center justify-center transition-all duration-500 ${isAnimating ? 'scale-0' : 'scale-100'}`}>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="text-center space-y-4">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-gray-900" data-testid="text-welcome-title">
                ¡Bienvenido a Wivobe!
              </h1>
              <p className="text-gray-600">
                Tu cuenta se ha creado exitosamente
              </p>
            </div>

            {/* User Info */}
            {user && (
              <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="rounded-full bg-primary/10 p-2">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-gray-900" data-testid="text-user-name">
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName}` 
                        : user.email
                      }
                    </p>
                    <p className="text-sm text-gray-500" data-testid="text-user-email">
                      {user.email}
                    </p>
                  </div>
                </div>
                
                {user.userType && (
                  <div className="flex items-center space-x-2">
                    {user.userType === 'owner' ? (
                      <>
                        <Building2 className="h-4 w-4 text-blue-600" />
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          Propietario
                        </Badge>
                      </>
                    ) : (
                      <>
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Inversor
                        </Badge>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Next Steps */}
            <div className="space-y-4">
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 mb-2">Próximos pasos:</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  {!user?.userType ? (
                    <>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <span>Selecciona tu tipo de cuenta</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                        <span>Completa tu perfil</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                        <span>Explora la plataforma</span>
                      </div>
                    </>
                  ) : user.userType === 'owner' ? (
                    <>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <span>Accede a tu panel de propietario</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                        <span>Publica tu primera propiedad</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                        <span>Conecta con inversores</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <span>Accede a tu panel de inversor</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                        <span>Busca oportunidades de inversión</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                        <span>Envía tu primera propuesta</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <Button 
                onClick={handleContinue}
                className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3 px-4 rounded-md transition-colors"
                data-testid="button-continue-welcome"
              >
                {!user?.userType ? 'Seleccionar tipo de cuenta' : 'Ir al dashboard'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            {/* Help Text */}
            <div className="text-center pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                ¿Necesitas ayuda? Visita nuestro{" "}
                <a href="/centro-formacion" className="underline hover:text-gray-700">
                  Centro de Formación
                </a>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}