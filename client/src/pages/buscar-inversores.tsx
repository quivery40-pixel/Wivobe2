import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MapPin, Building2, CheckCircle, Search, Filter, Users, TrendingUp, Euro, Shield } from "lucide-react";

export default function BuscarInversores() {
  const inversores = [
    {
      id: 1,
      nombre: "Carlos Ruiz",
      especialidad: "Reformas integrales",
      ubicacion: "Madrid",
      experiencia: "5 años",
      proyectos: 23,
      rating: 4.9,
      presupuesto: "50k - 200k",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      especialidades: ["Cocinas", "Baños", "Reformas completas"],
      verificado: true,
      descripcion: "Especialista en reformas de alta calidad con 5 años de experiencia en el sector inmobiliario."
    },
    {
      id: 2,
      nombre: "Ana Martín",
      especialidad: "Apartamentos turísticos",
      ubicacion: "Barcelona",
      experiencia: "7 años",
      proyectos: 31,
      rating: 4.8,
      presupuesto: "30k - 150k",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b3c8?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      especialidades: ["Apartamentos", "Diseño interior", "Gestión turística"],
      verificado: true,
      descripcion: "Experta en convertir propiedades en rentables apartamentos turísticos."
    },
    {
      id: 3,
      nombre: "Diego López",
      especialidad: "Viviendas familiares",
      ubicacion: "Valencia",
      experiencia: "3 años",
      proyectos: 18,
      rating: 4.7,
      presupuesto: "40k - 180k",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      especialidades: ["Viviendas", "Rehabilitación", "Eficiencia energética"],
      verificado: true,
      descripcion: "Especializado en rehabilitación de viviendas con criterios de sostenibilidad."
    },
    {
      id: 4,
      nombre: "María González",
      especialidad: "Locales comerciales",
      ubicacion: "Sevilla",
      experiencia: "6 años",
      proyectos: 27,
      rating: 4.9,
      presupuesto: "80k - 300k",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      especialidades: ["Comerciales", "Oficinas", "Espacios grandes"],
      verificado: true,
      descripcion: "Reconvertir locales comerciales en espacios residenciales rentables."
    }
  ];

  const criterios = [
    {
      titulo: "Experiencia Verificada",
      descripcion: "Todos nuestros inversores han sido evaluados y tienen un historial comprobado",
      icono: <CheckCircle className="h-8 w-8 text-green-600" />
    },
    {
      titulo: "Capacidad Financiera",
      descripcion: "Verificamos la solvencia económica antes de aprobar a cada inversor",
      icono: <Euro className="h-8 w-8 text-blue-600" />
    },
    {
      titulo: "Especialización",
      descripcion: "Cada inversor tiene áreas de especialización específicas",
      icono: <Building2 className="h-8 w-8 text-purple-600" />
    },
    {
      titulo: "Seguro Incluido",
      descripcion: "Todos los proyectos incluyen seguro de responsabilidad civil",
      icono: <Shield className="h-8 w-8 text-orange-600" />
    }
  ];

  return (
    <Layout>
      
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Inversores Verificados
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Conecta con inversores especializados en reforma y subarriendo. Todos verificados y con experiencia demostrada.
            </p>
          </div>

          {/* Criterios de verificación */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            {criterios.map((criterio, index) => (
              <Card key={index} className="p-6 text-center">
                <CardContent className="pt-0">
                  <div className="flex justify-center mb-4">
                    {criterio.icono}
                  </div>
                  <h3 className="font-bold mb-2">{criterio.titulo}</h3>
                  <p className="text-sm text-muted-foreground">{criterio.descripcion}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Filtros de búsqueda */}
          <Card className="p-6 mb-8">
            <CardContent className="pt-0">
              <div className="flex items-center mb-4">
                <Filter className="h-5 w-5 mr-2" />
                <h3 className="font-semibold">Filtrar Inversores</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Input placeholder="Ubicación..." className="w-full" />
                </div>
                <div>
                  <Input placeholder="Especialidad..." className="w-full" />
                </div>
                <div>
                  <Input placeholder="Presupuesto min..." className="w-full" />
                </div>
                <Button className="w-full">
                  <Search className="h-4 w-4 mr-2" />
                  Buscar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Lista de inversores */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {inversores.map((inversor) => (
              <Card key={inversor.id} className="p-6 hover:shadow-lg transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex items-start space-x-4 mb-6">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={inversor.avatar} alt={inversor.nombre} />
                      <AvatarFallback>{inversor.nombre.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-xl font-bold">{inversor.nombre}</h3>
                        {inversor.verificado && (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        )}
                      </div>
                      <p className="text-muted-foreground mb-2">{inversor.especialidad}</p>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {inversor.ubicacion}
                        </div>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 mr-1 text-yellow-500" />
                          {inversor.rating}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4">{inversor.descripcion}</p>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center p-3 bg-muted/30 rounded-lg">
                      <div className="font-bold text-primary">{inversor.proyectos}</div>
                      <div className="text-xs text-muted-foreground">Proyectos</div>
                    </div>
                    <div className="text-center p-3 bg-muted/30 rounded-lg">
                      <div className="font-bold text-primary">{inversor.experiencia}</div>
                      <div className="text-xs text-muted-foreground">Experiencia</div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="text-sm font-medium mb-2">Especialidades:</div>
                    <div className="flex flex-wrap gap-2">
                      {inversor.especialidades.map((esp, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {esp}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-muted-foreground">Presupuesto</div>
                      <div className="font-bold text-primary">{inversor.presupuesto}€</div>
                    </div>
                    <Button>
                      Contactar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-16 bg-primary/5 rounded-lg p-12">
            <h2 className="text-3xl font-bold mb-4">¿No encuentras el inversor ideal?</h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Publica tu propiedad y deja que los inversores especializados te contacten con sus mejores propuestas
            </p>
            <Button size="lg" className="px-8">
              Publicar mi Propiedad
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}