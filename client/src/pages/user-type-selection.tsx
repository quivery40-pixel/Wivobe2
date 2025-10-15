import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Building2, TrendingUp, Check, ArrowRight } from "lucide-react";

export default function UserTypeSelection() {
  const [selectedType, setSelectedType] = useState<"owner" | "investor" | null>(
    null,
  );
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const updateUserTypeMutation = useMutation({
    mutationFn: async (userType: "owner" | "investor") => {
      await apiRequest("PUT", "/api/auth/user/type", { userType });
    },
    onSuccess: () => {
      toast({
        title: "¡Perfecto!",
        description: "Tu cuenta ha sido configurada exitosamente.",
      });
      // Invalidate user query to refetch updated user
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      // Redirect based on user type
      if (selectedType === "owner") {
        setLocation("/owner-dashboard");
      } else {
        setLocation("/investor-dashboard");
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo configurar tu cuenta. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const handleContinue = () => {
    if (selectedType) {
      updateUserTypeMutation.mutate(selectedType);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-4xl w-full mx-auto">
        <div className="text-center mb-8">
          <img
            src="https://storage.googleapis.com/msgsndr/BAcNNFNCQAcoDFBAm29A/media/68c06068e7a3abbc5428093b.png"
            alt="Wivobe Logo"
            className="h-16 w-auto mx-auto mb-6"
          />
          <h1
            className="text-3xl font-bold text-foreground mb-2"
            data-testid="text-page-title"
          >
            ¡Bienvenido a Wivobe!
          </h1>
          <p className="text-muted-foreground text-lg">
            Para personalizar tu experiencia, selecciona el tipo de cuenta que
            mejor te describa
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Owner Option */}
          <Card
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedType === "owner"
                ? "ring-2 ring-primary border-primary bg-primary/5"
                : "hover:border-primary/50"
            }`}
            onClick={() => setSelectedType("owner")}
            data-testid="card-owner-type"
          >
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4">
                <div
                  className={`rounded-full p-6 ${
                    selectedType === "owner" ? "bg-primary" : "bg-primary/10"
                  }`}
                >
                  <Building2
                    className={`h-12 w-12 ${
                      selectedType === "owner" ? "text-white" : "text-primary"
                    }`}
                  />
                </div>
              </div>
              <CardTitle className="text-2xl">Soy Propietario</CardTitle>
              <CardDescription className="text-base">
                Tengo propiedades que quiero poner en alquiler para reformar y
                explotar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Publicar propiedades gratuitamente
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Conectar con inversores verificados
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Gestionar propuestas de reforma
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Herramientas de valoración
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Panel de control especializado
                  </span>
                </div>
              </div>
              {selectedType === "owner" && (
                <div className="mt-4 p-3 bg-primary/10 rounded-lg">
                  <p className="text-sm text-primary font-medium">
                    ✓ Opción seleccionada
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Investor Option */}
          <Card
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedType === "investor"
                ? "ring-2 ring-primary border-primary bg-primary/5"
                : "hover:border-primary/50"
            }`}
            onClick={() => setSelectedType("investor")}
            data-testid="card-investor-type"
          >
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4">
                <div
                  className={`rounded-full p-6 ${
                    selectedType === "investor" ? "bg-primary" : "bg-primary/10"
                  }`}
                >
                  <TrendingUp
                    className={`h-12 w-12 ${
                      selectedType === "investor"
                        ? "text-white"
                        : "text-primary"
                    }`}
                  />
                </div>
              </div>
              <CardTitle className="text-2xl">Soy Inversor</CardTitle>
              <CardDescription className="text-base">
                Busco oportunidades de inversión en reformas inmobiliarias y
                subarriendo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Acceso a propiedades exclusivas
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Calculadoras de rentabilidad ROI
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Enviar propuestas de reforma
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Centro de formación gratuito
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    Dashboard de inversión profesional
                  </span>
                </div>
              </div>
              {selectedType === "investor" && (
                <div className="mt-4 p-3 bg-primary/10 rounded-lg">
                  <p className="text-sm text-primary font-medium">
                    ✓ Opción seleccionada
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button
            size="lg"
            onClick={handleContinue}
            disabled={!selectedType || updateUserTypeMutation.isPending}
            className="px-8 py-3 text-lg"
            data-testid="button-continue"
          >
            {updateUserTypeMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Configurando...
              </>
            ) : (
              <>
                Continuar
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            Podrás cambiar esta configuración más tarde desde tu perfil
          </p>
        </div>
      </div>
    </div>
  );
}
