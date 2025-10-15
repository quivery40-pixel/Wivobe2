import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, User, ArrowRight } from "lucide-react";

export default function Blog() {
  const blogPosts = [
    {
      title: "Guía Completa: Cómo Evaluar una Propiedad para Reforma",
      excerpt: "Aprende a identificar las mejores oportunidades de inversión inmobiliaria y calcular el potencial de rentabilidad antes de invertir.",
      date: "15 Marzo 2024",
      author: "María González",
      category: "Inversión",
      image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"
    },
    {
      title: "Tendencias del Mercado Inmobiliario en España 2024",
      excerpt: "Análisis detallado de las principales ciudades españolas y las oportunidades de inversión más prometedoras para este año.",
      date: "12 Marzo 2024",
      author: "Carlos Ruiz",
      category: "Mercado",
      image: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"
    },
    {
      title: "Reforma Eficiente: Maximiza tu ROI con Estos Consejos",
      excerpt: "Estrategias probadas para optimizar costes de reforma sin comprometer la calidad final del proyecto inmobiliario.",
      date: "8 Marzo 2024",
      author: "Ana Martín",
      category: "Reforma",
      image: "https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"
    },
    {
      title: "Gestión de Inquilinos: Mejores Prácticas para el Éxito",
      excerpt: "Consejos esenciales para mantener una alta ocupación y minimizar problemas en tus propiedades de subarriendo.",
      date: "5 Marzo 2024",
      author: "Diego López",
      category: "Gestión",
      image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"
    },
    {
      title: "Financiación para Inversión Inmobiliaria: Opciones y Estrategias",
      excerpt: "Todo lo que necesitas saber sobre hipotecas de inversión, financiación alternativa y estructuras de capital.",
      date: "1 Marzo 2024",
      author: "Isabel Fernández",
      category: "Financiación",
      image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"
    },
    {
      title: "Casos de Éxito: 5 Inversiones que Generaron +20% ROI",
      excerpt: "Análisis detallado de inversiones reales exitosas y las claves que las llevaron al éxito financiero.",
      date: "28 Febrero 2024",
      author: "Roberto Sánchez",
      category: "Casos de Éxito",
      image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <div className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Blog de Inversión Inmobiliaria
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Consejos, estrategias y análisis de mercado para maximizar tus inversiones inmobiliarias
            </p>
          </div>
        </div>
      </div>

      {/* Featured Post */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="aspect-video lg:aspect-square">
                <img 
                  src={blogPosts[0].image} 
                  alt={blogPosts[0].title}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-8 lg:p-12">
                <div className="flex items-center space-x-4 mb-4">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                    Destacado
                  </span>
                  <span className="text-sm text-muted-foreground">{blogPosts[0].category}</span>
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">
                  {blogPosts[0].title}
                </h2>
                <p className="text-muted-foreground mb-6">
                  {blogPosts[0].excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>{blogPosts[0].author}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>{blogPosts[0].date}</span>
                    </div>
                  </div>
                  <Button>
                    Leer más
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </div>
          </Card>
        </div>
      </div>

      {/* Blog Grid */}
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">Artículos Recientes</h2>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">Todos</Button>
              <Button variant="ghost" size="sm">Inversión</Button>
              <Button variant="ghost" size="sm">Mercado</Button>
              <Button variant="ghost" size="sm">Reforma</Button>
              <Button variant="ghost" size="sm">Gestión</Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.slice(1).map((post, index) => (
              <Card key={index} className="overflow-hidden group hover:shadow-lg transition-shadow duration-300">
                <div className="aspect-video">
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="text-xs text-primary font-medium">{post.category}</span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">{post.date}</span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <User className="h-3 w-3" />
                      <span>{post.author}</span>
                    </div>
                    <Button variant="ghost" size="sm">
                      Leer más
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Newsletter */}
      <div className="py-20 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-6">
            Suscríbete a Nuestro Newsletter
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Recibe semanalmente los mejores consejos y oportunidades de inversión inmobiliaria
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <input 
              type="email" 
              placeholder="Tu email" 
              className="flex-1 px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <Button className="px-8">Suscribirse</Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
