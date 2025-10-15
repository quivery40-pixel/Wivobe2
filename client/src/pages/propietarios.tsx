import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building2, Euro, Shield, CheckCircle, Calculator, MapPin, Clock, Phone, Mail, Star } from "lucide-react";
import { Link } from "wouter";

export default function Propietarios() {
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
      {/* Hero Section */}
      <div className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Alquila tu Propiedad sin Complicaciones
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Más de 50.000 propietarios confían en nosotros. Ingresos garantizados desde el primer mes sin reformas ni gestión.
            </p>
            
            {/* Quick Calculator */}
            <Card className="max-w-2xl mx-auto mb-8">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Calcula tus ingresos potenciales</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Ciudad</label>
                    <Input placeholder="Madrid, Barcelona..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Metros</label>
                    <Input type="number" placeholder="75" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Habitaciones</label>
                    <Input type="number" placeholder="2" />
                  </div>
                </div>
                <Button className="w-full mt-4">
                  <Calculator className="mr-2 h-4 w-4" />
                  Calcular Ingresos
                </Button>
              </CardContent>
            </Card>
            
            {user?.userType === 'owner' && (
              <div className="flex justify-center gap-4">
                <Link href="/publish">
                  <Button size="lg" className="px-8">
                    Publicar Propiedad Gratis
                  </Button>
                </Link>
                <Link href="/owner-dashboard">
                  <Button variant="outline" size="lg" className="px-8">
                    Mi Panel
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Beneficios para Propietarios
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="bg-green-100 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-6">
                  <Euro className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold mb-4">Ingresos Garantizados</h3>
                <p className="text-muted-foreground mb-4">
                  Recibe ingresos mensuales fijos sin preocuparte por inquilinos morosos o vacíos.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Pago mensual garantizado</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Contratos de largo plazo</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="bg-blue-100 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-6">
                  <Building2 className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold mb-4">Sin Costes de Reforma</h3>
                <p className="text-muted-foreground mb-4">
                  El inversor se encarga de todas las reformas y mejoras necesarias.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Reformas integrales incluidas</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Mantenimiento cubierto</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="bg-purple-100 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-6">
                  <Shield className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold mb-4">Gestión Profesional</h3>
                <p className="text-muted-foreground mb-4">
                  Olvídate de la gestión diaria. Todo se maneja profesionalmente.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Gestión de inquilinos</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Soporte 24/7</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Success Stories */}
      <div className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Casos de Éxito Reales
            </h2>
            <p className="text-xl text-muted-foreground">
              Propietarios que ya están generando ingresos con nosotros
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                    <span className="text-primary font-bold">MG</span>
                  </div>
                  <div>
                    <div className="font-semibold">María González</div>
                    <div className="text-sm text-muted-foreground flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      Madrid Centro
                    </div>
                  </div>
                </div>
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground text-sm mb-4">
                  "Mi piso estaba vacío 6 meses. Ahora genero €1,400/mes fijos sin preocuparme de nada. El mejor servicio."
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">€1,400</div>
                    <div className="text-muted-foreground">Ingresos/mes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">€0</div>
                    <div className="text-muted-foreground">Reforma</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                    <span className="text-primary font-bold">CR</span>
                  </div>
                  <div>
                    <div className="font-semibold">Carlos Ruiz</div>
                    <div className="text-sm text-muted-foreground flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      Barcelona
                    </div>
                  </div>
                </div>
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground text-sm mb-4">
                  "Tenía una casa heredada que no sabía cómo rentabilizar. Ahora recibo €2,100 mensuales garantizados."
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">€2,100</div>
                    <div className="text-muted-foreground">Ingresos/mes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">24h</div>
                    <div className="text-muted-foreground">En alquilar</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                    <span className="text-primary font-bold">AM</span>
                  </div>
                  <div>
                    <div className="font-semibold">Ana Martín</div>
                    <div className="text-sm text-muted-foreground flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      Valencia
                    </div>
                  </div>
                </div>
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground text-sm mb-4">
                  "Increíble servicio. Mi apartamento necesitaba reforma completa y ellos se encargaron de todo."
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">€950</div>
                    <div className="text-muted-foreground">Ingresos/mes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">€15K</div>
                    <div className="text-muted-foreground">Ahorro reforma</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      {/* How it Works */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Proceso Simple en 3 Pasos
            </h2>
            <p className="text-xl text-muted-foreground">
              Te acompañamos en todo el proceso
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center relative">
              <div className="bg-primary rounded-full p-6 w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-xl font-bold mb-4">Valoración Gratuita</h3>
              <p className="text-muted-foreground mb-4">
                Nuestros expertos valoran tu propiedad y te dan una estimación de ingresos en 24h.
              </p>
              <div className="text-sm text-primary font-medium">
                <Clock className="h-4 w-4 inline mr-1" />
                Valoración en 24h
              </div>
            </div>
            
            <div className="text-center relative">
              <div className="bg-primary rounded-full p-6 w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-xl font-bold mb-4">Preparamos tu Propiedad</h3>
              <p className="text-muted-foreground mb-4">
                Si es necesario, realizamos las reformas sin coste para ti. Fotografía profesional incluida.
              </p>
              <div className="text-sm text-primary font-medium">
                <CheckCircle className="h-4 w-4 inline mr-1" />
                Reforma sin coste
              </div>
            </div>
            
            <div className="text-center relative">
              <div className="bg-primary rounded-full p-6 w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">3</span>
              </div>
              <h3 className="text-xl font-bold mb-4">Cobra Desde el Día 1</h3>
              <p className="text-muted-foreground mb-4">
                Empiezas a cobrar inmediatamente. Nosotros nos ocupamos de todo: inquilinos, mantenimiento, gestión.
              </p>
              <div className="text-sm text-primary font-medium">
                <Euro className="h-4 w-4 inline mr-1" />
                Pago garantizado
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Contact Section */}
      <div className="py-20 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              ¿Tienes Dudas? Te Llamamos Gratis
            </h2>
            <p className="text-xl text-muted-foreground">
              Nuestro equipo de expertos te asesora sin compromiso
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="text-center">
                  <Phone className="h-16 w-16 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">Te Llamamos Ahora</h3>
                  <p className="text-muted-foreground mb-6">Déjanos tu número y te llamamos en menos de 5 minutos</p>
                  <div className="space-y-4">
                    <Input placeholder="Tu teléfono" type="tel" />
                    <Button className="w-full" size="lg">
                      Quiero que me llamen
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="text-center">
                  <Mail className="h-16 w-16 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-bold mb-2">Contacto Directo</h3>
                  <p className="text-muted-foreground mb-6">Habla directamente con nuestro equipo</p>
                  <div className="space-y-4">
                    <div className="text-2xl font-bold text-primary">900 123 456</div>
                    <div className="text-sm text-muted-foreground">Lunes a Viernes 9:00 - 19:00</div>
                    <Button variant="outline" className="w-full" size="lg">
                      Enviar WhatsApp
                    </Button>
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
