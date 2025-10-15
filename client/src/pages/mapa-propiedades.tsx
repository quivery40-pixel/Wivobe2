import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Filter, Search, TrendingUp, Euro, Building } from "lucide-react";

export default function MapaPropiedades() {

  return (
    <Layout>
      
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Mapa de Propiedades</h1>
              <p className="text-muted-foreground">Explora oportunidades de inversión por ubicación</p>
            </div>
            <Button onClick={() => window.location.href = '/properties'}>
              <Building className="mr-2 h-4 w-4" />
              Vista Lista
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-4">
                <CardContent className="pt-0">
                  <div className="flex items-center mb-6">
                    <Filter className="h-5 w-5 mr-2" />
                    <h3 className="font-semibold">Filtros</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Ubicación</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Ciudad, barrio..." className="pl-10" />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Precio máximo</label>
                      <Input type="number" placeholder="300,000" />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">ROI mínimo</label>
                      <Input type="number" placeholder="15" />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Estado</label>
                      <select className="w-full p-2 border border-border rounded">
                        <option>Todos</option>
                        <option>Para reformar</option>
                        <option>Buen estado</option>
                        <option>Obra nueva</option>
                      </select>
                    </div>
                    
                    <Button className="w-full">Aplicar Filtros</Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Map Area */}
            <div className="lg:col-span-3">
              <Card className="overflow-hidden">
                <div className="relative h-96 bg-gray-100 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="h-16 w-16 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Mapa Interactivo</h3>
                    <p className="text-muted-foreground mb-4">
                      Visualiza todas las propiedades disponibles en el mapa
                    </p>
                    <div className="text-sm text-muted-foreground">
                      [Aquí iría integrado Google Maps o similar]
                    </div>
                  </div>
                </div>
              </Card>
              
              {/* Property Cards Grid */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold mb-1">Apartamento Madrid Centro</h4>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3 mr-1" />
                          Malasaña, Madrid
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800">ROI 18%</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Precio:</span>
                        <div className="font-semibold">€250,000</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Alquiler:</span>
                        <div className="font-semibold">€1,200/mes</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold mb-1">Piso Barcelona</h4>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3 mr-1" />
                          Gràcia, Barcelona
                        </div>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">ROI 22%</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Precio:</span>
                        <div className="font-semibold">€180,000</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Alquiler:</span>
                        <div className="font-semibold">€1,100/mes</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="text-center mt-8">
                <p className="text-muted-foreground mb-4">¿No encuentras lo que buscas?</p>
                <Button onClick={() => window.location.href = '/properties'}>
                  Ver Todas las Propiedades
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}