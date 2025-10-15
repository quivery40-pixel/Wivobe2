import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Target, Shield, Users, BarChart3, CheckCircle } from "lucide-react";
import { Link } from "wouter";

export default function Inversores() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
    </div>;
  }

  return (
    <Layout>
      <div className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Para Inversores
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Accede a oportunidades de inversión inmobiliaria verificadas con potencial de alta rentabilidad a través de reforma y subarriendo.
            </p>
            {user?.userType === 'investor' && (
              <div className="flex justify-center gap-4">
                <Link href="/properties">
                  <Button size="lg" className="px-8">
                    Explorar Propiedades
                  </Button>
                </Link>
                <Link href="/investor-dashboard">
                  <Button variant="outline" size="lg" className="px-8">
                    Mi Panel
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Investment Stats */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">18-25%</div>
              <div className="text-muted-foreground">ROI Promedio</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">€2.5M</div>
              <div className="text-muted-foreground">Invertido</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">850+</div>
              <div className="text-muted-foreground">Inversores Activos</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">95%</div>
              <div className="text-muted-foreground">Satisfacción</div>
            </div>
          </div>
        </div>
      </div>

      {/* Investment Benefits */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              ¿Por Qué Invertir con Wivobe?
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="bg-green-100 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-6">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold mb-4">Alta Rentabilidad</h3>
                <p className="text-muted-foreground mb-4">
                  Rentabilidades superiores al 18% anual mediante reforma y subarriendo.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>ROI calculado y verificado</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Retorno de inversión rápido</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="bg-blue-100 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-6">
                  <Target className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold mb-4">Oportunidades Verificadas</h3>
                <p className="text-muted-foreground mb-4">
                  Todas las propiedades son analizadas por nuestro equipo de expertos.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Análisis de mercado completo</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Potencial verificado</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="bg-purple-100 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-6">
                  <Shield className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold mb-4">Inversión Segura</h3>
                <p className="text-muted-foreground mb-4">
                  Contratos seguros y garantías legales para proteger tu inversión.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Contratos legales blindados</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Seguros incluidos</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Investment Process */}
      <div className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Proceso de Inversión
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary rounded-full p-6 w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-xl font-bold mb-4">Explora Oportunidades</h3>
              <p className="text-muted-foreground">
                Navega por nuestra selección de propiedades verificadas.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary rounded-full p-6 w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-xl font-bold mb-4">Analiza y Propón</h3>
              <p className="text-muted-foreground">
                Revisa los números y envía tu propuesta de inversión.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary rounded-full p-6 w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">3</span>
              </div>
              <h3 className="text-xl font-bold mb-4">Reforma y Gestiona</h3>
              <p className="text-muted-foreground">
                Ejecuta la reforma y gestiona el subarriendo.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary rounded-full p-6 w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">4</span>
              </div>
              <h3 className="text-xl font-bold mb-4">Genera Rentabilidad</h3>
              <p className="text-muted-foreground">
                Disfruta de los ingresos mensuales y ROI planificado.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Success Stories */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Casos de Éxito
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="bg-green-100 rounded-full p-4 w-16 h-16 flex items-center justify-center">
                    <BarChart3 className="h-8 w-8 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Piso en Madrid Centro</h3>
                    <p className="text-muted-foreground">Reforma integral + subarriendo</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary">22%</div>
                    <div className="text-sm text-muted-foreground">ROI Anual</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">8 meses</div>
                    <div className="text-sm text-muted-foreground">Retorno inversión</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="bg-blue-100 rounded-full p-4 w-16 h-16 flex items-center justify-center">
                    <BarChart3 className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Casa en Valencia</h3>
                    <p className="text-muted-foreground">División en estudios</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary">25%</div>
                    <div className="text-sm text-muted-foreground">ROI Anual</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">10 meses</div>
                    <div className="text-sm text-muted-foreground">Retorno inversión</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
