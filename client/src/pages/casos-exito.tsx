import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, MapPin, Calendar, Euro, Users, Award, Clock, Building2, BarChart3 } from "lucide-react";

export default function CasosExito() {

  const casosExito = [
    {
      id: 1,
      titulo: "Apartamento en Madrid Centro - ROI 22%",
      ubicacion: "Madrid, Malasaña",
      inversion: 85000,
      valorActual: 195000,
      alquilerMensual: 1400,
      roi: 22.3,
      tiempoRecuperacion: "4.5 años",
      fechaCompra: "Enero 2023",
      tiempoReforma: "3 meses",
      descripcion: "Apartamento de 65m² que requería reforma integral. Transformado en moderno loft con acabados de calidad.",
      detalles: [
        "Reforma completa: cocina, baño, suelos",
        "Redistribución de espacios",
        "Instalación de aire acondicionado",
        "Mobiliario incluido para mayor rentabilidad"
      ],
      resultados: [
        "Alquilado en 2 semanas",
        "Ocupación del 98% primer año",
        "Revalorización del 15%",
        "ROI real: 22.3%"
      ]
    },
    {
      id: 2,
      titulo: "Casa Adosada en Valencia - ROI 25%",
      ubicacion: "Valencia, Ruzafa",
      inversion: 65000,
      valorActual: 165000,
      alquilerMensual: 1100,
      roi: 25.1,
      tiempoRecuperacion: "4 años",
      fechaCompra: "Marzo 2023",
      tiempoReforma: "4 meses",
      descripcion: "Casa de 95m² con jardín convertida en vivienda familiar moderna con espacios optimizados.",
      detalles: [
        "Reforma estructural parcial",
        "Ampliación de cocina al jardín",
        "Dos baños completos nuevos",
        "Sistema de climatización eficiente"
      ],
      resultados: [
        "Familia estable desde el inicio",
        "Contrato de 3 años firmado",
        "Valorización del 20%",
        "ROI real: 25.1%"
      ]
    },
    {
      id: 3,
      titulo: "Piso en Barcelona - ROI 19%",
      ubicacion: "Barcelona, Gràcia",
      inversion: 95000,
      valorActual: 225000,
      alquilerMensual: 1650,
      roi: 19.2,
      tiempoRecuperacion: "5.2 años",
      fechaCompra: "Octubre 2022",
      tiempoReforma: "2.5 meses",
      descripcion: "Piso de 80m² en edificio modernista restaurado con acabados originales conservados.",
      detalles: [
        "Restauración de elementos originales",
        "Cocina integrada con office",
        "Baño con bañera y ducha",
        "Terraza acristalada"
      ],
      resultados: [
        "Inquilino de larga duración",
        "Sin vacíos en 18 meses",
        "Incremento del 12% en valoración",
        "ROI real: 19.2%"
      ]
    }
  ];

  const estadisticas = [
    { label: "ROI Promedio", valor: "22.2%", icono: TrendingUp, color: "text-green-600" },
    { label: "Proyectos Completados", valor: "156", icono: Building2, color: "text-blue-600" },
    { label: "Inversión Total", valor: "€8.2M", icono: Euro, color: "text-purple-600" },
    { label: "Tiempo Promedio Reforma", valor: "3.2 meses", icono: Clock, color: "text-orange-600" }
  ];

  return (
    <Layout>
      
      {/* Hero Section */}
      <div className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Casos de Éxito Reales
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Descubre cómo nuestros inversores han conseguido rentabilidades excepcionales en proyectos reales
            </p>
          </div>
          
          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {estadisticas.map((stat, index) => (
              <Card key={index} className="p-6 text-center">
                <CardContent className="pt-0">
                  <div className={`w-12 h-12 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center`}>
                    <stat.icono className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div className="text-2xl font-bold text-foreground mb-1">{stat.valor}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Cases Grid */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-12">
            {casosExito.map((caso, index) => (
              <Card key={caso.id} className="overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-3">
                  {/* Image */}
                  <div className="aspect-video lg:aspect-square">
                    <img 
                      src={`https://images.unsplash.com/photo-${index === 0 ? '1545324418' : index === 1 ? '1502672260' : '1570129477'}${index === 0 ? '-cc1a3fa10c00' : index === 1 ? '266-1c1ef2d93688' : '492-45c003edd2be'}?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400`}
                      alt={caso.titulo}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Content */}
                  <div className="lg:col-span-2 p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <h3 className="text-2xl font-bold text-foreground mb-2">{caso.titulo}</h3>
                        <div className="flex items-center text-muted-foreground mb-4">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{caso.ubicacion}</span>
                          <Calendar className="h-4 w-4 ml-4 mr-2" />
                          <span>{caso.fechaCompra}</span>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800 text-lg px-3 py-1">
                        ROI {caso.roi}%
                      </Badge>
                    </div>
                    
                    <p className="text-muted-foreground mb-6">{caso.descripcion}</p>
                    
                    {/* Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-lg font-bold text-blue-800">€{caso.inversion.toLocaleString()}</div>
                        <div className="text-xs text-blue-600">Inversión</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-lg font-bold text-green-800">€{caso.alquilerMensual}</div>
                        <div className="text-xs text-green-600">Alquiler/mes</div>
                      </div>
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <div className="text-lg font-bold text-purple-800">€{caso.valorActual.toLocaleString()}</div>
                        <div className="text-xs text-purple-600">Valor Actual</div>
                      </div>
                      <div className="text-center p-3 bg-orange-50 rounded-lg">
                        <div className="text-lg font-bold text-orange-800">{caso.tiempoReforma}</div>
                        <div className="text-xs text-orange-600">Reforma</div>
                      </div>
                    </div>
                    
                    {/* Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center">
                          <Building2 className="h-4 w-4 mr-2 text-primary" />
                          Reformas Realizadas
                        </h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          {caso.detalles.map((detalle, idx) => (
                            <li key={idx} className="flex items-start">
                              <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                              {detalle}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center">
                          <BarChart3 className="h-4 w-4 mr-2 text-primary" />
                          Resultados Obtenidos
                        </h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          {caso.resultados.map((resultado, idx) => (
                            <li key={idx} className="flex items-start">
                              <span className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                              {resultado}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-primary/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Award className="h-16 w-16 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-foreground mb-6">
            ¿Listo para tu Próximo Éxito?
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Únete a más de 850 inversores que ya están generando rentabilidades excepcionales
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg" onClick={() => window.location.href = '/properties'}>
              Explorar Oportunidades
            </Button>
            <Button variant="outline" size="lg" onClick={() => window.location.href = '/calculadoras'}>
              Calcular ROI
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}