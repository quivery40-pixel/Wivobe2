import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Play, Download, Users, Clock, Award, CheckCircle, Star } from "lucide-react";

export default function CentroFormacion() {

  const cursos = [
    {
      id: 1,
      titulo: "Fundamentos de Inversión Inmobiliaria",
      descripcion: "Aprende los conceptos básicos para empezar a invertir en propiedades con éxito",
      nivel: "Principiante",
      duracion: "4 horas",
      modulos: 8,
      estudiantes: 1250,
      rating: 4.8,
      precio: "Gratis",
      temas: ["Análisis de mercado", "Financiación", "Tipos de inversión", "Marco legal básico"]
    },
    {
      id: 2,
      titulo: "Estrategias de Reforma y Rentabilidad",
      descripcion: "Maximiza el ROI de tus inversiones a través de reformas inteligentes",
      nivel: "Intermedio",
      duracion: "6 horas",
      modulos: 12,
      estudiantes: 850,
      rating: 4.9,
      precio: "€49",
      temas: ["Planificación de reformas", "Gestión de obras", "Control de costes", "Incremento de valor"]
    },
    {
      id: 3,
      titulo: "Gestión Avanzada de Propiedades",
      descripcion: "Optimiza la gestión de tu portfolio inmobiliario para maximizar beneficios",
      nivel: "Avanzado",
      duracion: "8 horas",
      modulos: 15,
      estudiantes: 420,
      rating: 4.7,
      precio: "€99",
      temas: ["Portfolio management", "Inquilinos premium", "Optimización fiscal", "Escalabilidad"]
    }
  ];

  const recursos = [
    {
      titulo: "Guía de Análisis de Mercado",
      descripcion: "Metodología completa para evaluar zonas de inversión",
      tipo: "PDF",
      icono: Download,
      gratuito: true
    },
    {
      titulo: "Calculadora de ROI Avanzada",
      descripcion: "Herramienta Excel para análisis financiero detallado",
      tipo: "Excel",
      icono: Download,
      gratuito: false
    },
    {
      titulo: "Webinar: Tendencias 2024",
      descripcion: "Análisis del mercado inmobiliario actual y proyecciones",
      tipo: "Video",
      icono: Play,
      gratuito: true
    },
    {
      titulo: "Checklist de Due Diligence",
      descripcion: "Lista completa para evaluar cualquier propiedad",
      tipo: "PDF",
      icono: Download,
      gratuito: true
    }
  ];

  return (
    <Layout>
      
      {/* Hero Section */}
      <div className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <BookOpen className="h-16 w-16 text-primary mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Centro de Formación
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Desarrolla tus habilidades como inversor inmobiliario con nuestros cursos especializados
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="p-6 text-center">
              <CardContent className="pt-0">
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">2,500+</div>
                <div className="text-sm text-muted-foreground">Estudiantes</div>
              </CardContent>
            </Card>
            <Card className="p-6 text-center">
              <CardContent className="pt-0">
                <BookOpen className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">15</div>
                <div className="text-sm text-muted-foreground">Cursos Activos</div>
              </CardContent>
            </Card>
            <Card className="p-6 text-center">
              <CardContent className="pt-0">
                <Star className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">4.8</div>
                <div className="text-sm text-muted-foreground">Rating Promedio</div>
              </CardContent>
            </Card>
            <Card className="p-6 text-center">
              <CardContent className="pt-0">
                <Award className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold">95%</div>
                <div className="text-sm text-muted-foreground">Satisfacción</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Courses Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-6">Cursos Especializados</h2>
            <p className="text-xl text-muted-foreground">Formación práctica impartida por inversores experimentados</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {cursos.map((curso) => (
              <Card key={curso.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <Play className="h-16 w-16 text-primary" />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <Badge variant={curso.nivel === 'Principiante' ? 'secondary' : curso.nivel === 'Intermedio' ? 'default' : 'destructive'}>
                      {curso.nivel}
                    </Badge>
                    <div className="text-right">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                        <span className="text-sm font-medium">{curso.rating}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{curso.estudiantes} estudiantes</div>
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-3">{curso.titulo}</h3>
                  <p className="text-muted-foreground mb-4">{curso.descripcion}</p>
                  
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {curso.duracion}
                    </div>
                    <div className="flex items-center">
                      <BookOpen className="h-4 w-4 mr-1" />
                      {curso.modulos} módulos
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h4 className="font-semibold mb-2">Contenido:</h4>
                    <ul className="space-y-1">
                      {curso.temas.map((tema, idx) => (
                        <li key={idx} className="flex items-center text-sm">
                          <CheckCircle className="h-3 w-3 text-green-600 mr-2" />
                          {tema}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-primary">{curso.precio}</div>
                    <Button>{curso.precio === 'Gratis' ? 'Comenzar' : 'Inscribirse'}</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Resources Section */}
      <div className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-6">Recursos Gratuitos</h2>
            <p className="text-xl text-muted-foreground">Herramientas y materiales para potenciar tu aprendizaje</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recursos.map((recurso, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <CardContent className="pt-0">
                  <div className="text-center">
                    <div className="bg-primary/10 rounded-full p-4 w-16 h-16 flex items-center justify-center mx-auto mb-4">
                      <recurso.icono className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{recurso.titulo}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{recurso.descripcion}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant={recurso.gratuito ? 'secondary' : 'default'}>
                        {recurso.gratuito ? 'Gratis' : 'Premium'}
                      </Badge>
                      <Button size="sm" variant="outline">
                        {recurso.tipo === 'Video' ? 'Ver' : 'Descargar'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Award className="h-16 w-16 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-foreground mb-6">
            Conviértete en un Inversor Experto
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Únete a nuestra comunidad de inversores y accede a formación exclusiva
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg">Explorar Cursos</Button>
            <Button variant="outline" size="lg">Recursos Gratuitos</Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}