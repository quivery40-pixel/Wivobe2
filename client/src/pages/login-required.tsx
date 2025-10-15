import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

export default function LoginRequired() {
  const [, setLocation] = useLocation();

  const handleLogin = () => {
    setLocation("/login");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
            <Lock className="h-8 w-8 text-muted-foreground" />
          </div>
          
          <h1 className="text-3xl font-semibold text-foreground mb-3">
            Acceso Restringido
          </h1>
          
          <p className="text-muted-foreground text-base">
            Inicia sesión para acceder a esta sección
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <p className="text-sm text-muted-foreground mb-4">
            Esta sección requiere autenticación para:
          </p>
          
          <ul className="space-y-3">
            <li className="flex items-start text-sm">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-3 flex-shrink-0"></span>
              <span className="text-foreground">Ver detalles completos de propiedades</span>
            </li>
            <li className="flex items-start text-sm">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-3 flex-shrink-0"></span>
              <span className="text-foreground">Gestionar tus inversiones o propiedades</span>
            </li>
            <li className="flex items-start text-sm">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-3 flex-shrink-0"></span>
              <span className="text-foreground">Enviar propuestas y guardar favoritos</span>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <Button
            onClick={handleLogin}
            className="w-full"
            size="lg"
            data-testid="button-go-to-login"
          >
            Iniciar Sesión
          </Button>

          <Button
            variant="outline"
            onClick={() => setLocation("/")}
            className="w-full"
            size="lg"
            data-testid="button-back-home"
          >
            Volver al inicio
          </Button>
        </div>

        <p className="text-sm text-center text-muted-foreground mt-6">
          ¿No tienes cuenta?{" "}
          <button
            onClick={handleLogin}
            className="text-primary hover:underline font-medium"
          >
            Regístrate gratis
          </button>
        </p>
      </div>
    </div>
  );
}
