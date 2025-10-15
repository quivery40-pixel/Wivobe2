import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import {
  TrendingUp,
  ShieldCheck,
  Users,
  Euro,
  Star,
  MapPin,
  Building,
  Award,
  Calculator,
  FileText,
  Handshake,
  Shield,
  Settings,
  BarChart3,
  Building2,
  Eye,
  Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import SearchBar from "@/components/search-bar";
import type { PropertyWithOwner } from "@shared/schema";
import wivobeVideo from "@assets/Generated File October 14, 2025 - 5_36PM_1760456640136.mp4";

// Featured Properties Component
function FeaturedProperties() {
  const {
    data: properties = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<PropertyWithOwner[]>({
    queryKey: ["/api/properties/featured"],
    retry: false,
  });

  // Helper function to get property image
  const getPropertyImage = (property: PropertyWithOwner) => {
    if (property.images && property.images.length > 0) {
      return property.images[0];
    }
    // Fallback images based on city/location
    const fallbackImages = [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
    ];
    return fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
  };

  // Helper function to get state label
  const getStateLabel = (state: string) => {
    const labels: { [key: string]: string } = {
      "para-reformar": "Para reformar",
      "buen-estado": "Buen estado",
      reformado: "Reformado",
    };
    return labels[state] || state;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <div className="w-full h-48 bg-gray-200"></div>
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-6 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="flex justify-between items-center">
                  <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-8 bg-gray-200 rounded w-20"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <Building className="h-6 w-6 text-red-600" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-gray-900">
          Error al cargar propiedades
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Hubo un problema al obtener las propiedades destacadas.
          {error instanceof Error && (
            <span className="block text-xs text-gray-400 mt-1">
              {error.message}
            </span>
          )}
        </p>
        <div className="mt-6 flex justify-center space-x-3">
          <Button variant="outline" onClick={() => refetch()}>
            <Loader2 className="mr-2 h-4 w-4" />
            Reintentar
          </Button>
          <Button onClick={() => (window.location.href = "/properties")}>
            Ver todas las propiedades
          </Button>
        </div>
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="text-center py-12">
        <Building className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-4 text-lg font-medium text-gray-900">
          No hay propiedades destacadas
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          Vuelve pronto para ver las mejores oportunidades de inversión.
        </p>
        <div className="mt-6">
          <Button onClick={() => (window.location.href = "/properties")}>
            Ver todas las propiedades
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {properties.map((property, index) => (
        <Card
          key={property.id}
          className="group hover:shadow-xl transition-shadow duration-300 cursor-pointer"
          onClick={() => (window.location.href = `/properties/${property.id}`)}
          data-testid={`featured-property-${index}`}
        >
          <div className="relative overflow-hidden">
            <img
              src={getPropertyImage(property)}
              alt={property.title}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                // If image fails to load, use fallback
                (e.target as HTMLImageElement).src =
                  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250";
              }}
            />
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-gray-800 px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
              <Eye className="h-3 w-3" />
              <span>{property.views || 0} vistas</span>
            </div>
          </div>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2 mb-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {property.city}
              </span>
            </div>
            <h3
              className="text-lg font-semibold mb-2 overflow-hidden"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {property.title}
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              {property.surface} m² • {property.bedrooms} hab •{" "}
              {property.bathrooms} baño • {getStateLabel(property.currentState)}
            </p>
            <div className="flex justify-between items-center">
              <div>
                <div className="text-2xl font-bold text-primary">
                  €{Number(property.expectedRent).toLocaleString("es-ES")}/mes
                </div>
              </div>
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = `/properties/${property.id}`;
                }}
              >
                Ver detalles
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Dynamic text animation component
function DynamicText() {
  const wordPairs = [
    { first: "Reformar", second: "Subarrendar" },
    { first: "Transformar", second: "Multiplicar" },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);

      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % wordPairs.length);
        setIsAnimating(false);
      }, 400);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="inline-block relative overflow-hidden">
      <div
        className={`transition-all duration-500 ease-in-out transform ${
          isAnimating
            ? "translate-y-full opacity-0"
            : "translate-y-0 opacity-100"
        }`}
        style={{
          transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <span className="text-secondary">{wordPairs[currentIndex].first}</span>{" "}
        y{" "}
        <span className="text-secondary">{wordPairs[currentIndex].second}</span>
      </div>
    </div>
  );
}

// Sliding Background Component
function SlidingCityBackground() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const cityImages = [
    {
      url: "https://images.unsplash.com/photo-1562883676-8c7feb83f09b?auto=format&fit=crop&w=1920&h=800",
      city: "Barcelona",
    },
    {
      url: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1920&h=800",
      city: "Madrid",
    },
    {
      url: "https://plus.unsplash.com/premium_photo-1697729417574-e41f0c327665?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8dmFsZW5jaWElMjBzcGFpbnxlbnwwfHwwfHx8MA%3D%3D&fm=jpg&q=60&w=3000",
      city: "Valencia",
    },
    {
      url: "https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=1920&h=800",
      city: "Sevilla",
    },
    {
      url: "https://images.unsplash.com/photo-1663844234274-7089dd2d8243?fm=jpg&q=60&w=3000&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1yZWxhdGVkfDE1fHx8ZW58MHx8fHx8",
      city: "Bilbao",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % cityImages.length);
    }, 5000); // Change image every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {cityImages.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            index === currentIndex
              ? "opacity-100 translate-x-0"
              : index ===
                  (currentIndex - 1 + cityImages.length) % cityImages.length
                ? "opacity-0 -translate-x-full"
                : "opacity-0 translate-x-full"
          }`}
          style={{
            backgroundImage: `url('${image.url}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      ))}
    </div>
  );
}

function DynamicHeroTitle() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const titleVariations = [
    { prefix: "Tu propiedad,", word1: "rentable", word2: "sin preocupaciones" },
    { prefix: "Tu propiedad,", word1: "revalorizada", word2: "sin esfuerzo" },
    { prefix: "Invierte inteligente,", word1: "con seguridad", word2: "alta rentabilidad" },
    { prefix: "Tu propiedad,", word1: "transformada", word2: "sin complicaciones" },
    { prefix: "Oportunidades únicas,", word1: "rentabilidad verificada", word2: "sin riesgos" },
    { prefix: "Tu propiedad,", word1: "optimizada", word2: "sin gestión" },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % titleVariations.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-[140px] md:h-[180px] mb-6 flex items-center justify-center">
      {titleVariations.map((variation, index) => (
        <h1
          key={index}
          className={`absolute inset-0 text-4xl md:text-6xl font-bold flex items-center justify-center px-4 transition-opacity duration-1000 drop-shadow-lg ${
            index === currentIndex ? "opacity-100" : "opacity-0"
          }`}
        >
          <span className="text-center">
            {variation.prefix} {variation.word1} y {variation.word2}
          </span>
        </h1>
      ))}
    </div>
  );
}

export default function Landing() {
  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary to-primary/80 text-white overflow-hidden">
        <SlidingCityBackground />
        <div className="absolute inset-0 bg-black/40"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center max-w-3xl mx-auto">
            <DynamicHeroTitle />
            <p className="text-xl mb-8 text-white/90 drop-shadow-lg">
              Conectamos tu inmueble con inversores de confianza que asumen la reforma, la gestión y te garantizan un ingreso mensual fijo. Descubre el potencial oculto de tu propiedad.
            </p>

            <SearchBar />
          </div>
        </div>
      </div>

      {/* About Company Section */}
      <div className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                Sobre Wivobe
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Wivobe nace en 2025 con la misión de transformar el mercado inmobiliario español, ofreciendo un portal innovador que conecta a propietarios con inversores interesados en proyectos de subarriendo y subarriendo con reforma. Con sede en Madrid y vocación nacional, ponemos la tecnología al servicio del sector para crear un espacio seguro, transparente y accesible, donde propietarios e inversores puedan generar oportunidades de negocio de manera sencilla.
              </p>
              <p className="text-lg text-muted-foreground mb-6">
                Usamos la tecnología no solo para conectar a estas dos partes, sino para crear un ecosistema donde todos ganan. Creemos en un modelo más justo, transparente y eficiente que revaloriza cada metro cuadrado y genera riqueza de forma sostenible.
              </p>
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Award className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium">
                    Certificado ISO 27001
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium">Regulado por CNMV</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <video
                src={wivobeVideo}
                className="rounded-lg shadow-xl w-full"
                autoPlay
                loop
                muted
                playsInline
              />
              
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-lg shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 p-2 rounded-full">
                    <Users className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">Cualquier tipo de propiedad</div>
                    <div className="text-xs text-muted-foreground">
                      En toda España
                    </div>
                  </div>
                </div>
              </div>
              
            </div>
          </div>
        </div>
      </div>

                    
      {/* Featured Properties Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Propiedades Destacadas
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Oportunidades seleccionadas con alto potencial de rentabilidad
            </p>
          </div>

          <FeaturedProperties />

          <div className="text-center mt-12">
            <Button
              size="lg"
              className="px-8"
              onClick={() => (window.location.href = "/properties")}
            >
              Ver todas las propiedades
            </Button>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="py-20 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Transforma tu propiedad en 3 simples pasos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* For Property Owners */}
            <Card className="p-8">
              <CardContent className="pt-0">
                <div className="bg-primary/10 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-6">
                  <Building className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-6">
                  Gana más, sin esfuerzo
                </h3>
                
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">
                        Publica tu propiedad gratis
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Describe tu inmueble en menos de 5 minutos. Nuestro sistema te guiará.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">
                        Recibe ofertas de inversores verificados
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Analiza propuestas que incluyen la reforma y un plan de rentabilidad claro, sin coste para ti.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">
                        Firma el contrato y empieza a cobrar
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Formaliza el acuerdo con seguridad jurídica y recibe tu primer ingreso. Nosotros nos encargamos del resto.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* For Investors */}
            <Card className="p-8">
              <CardContent className="pt-0">
                <div className="bg-secondary/10 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-6">
                  <TrendingUp className="h-8 w-8 text-secondary" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-6">
                  Invierte de forma inteligente
                </h3>
                
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center font-bold">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">
                        Encuentra oportunidades únicas
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Filtra propiedades con alto potencial de revalorización, analizadas por nuestro equipo.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center font-bold">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">
                        Presenta tu proyecto de reforma y subarriendo
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Utiliza nuestras calculadoras de ROI y análisis de mercado para crear una oferta ganadora.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center font-bold">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-2">
                        Gestiona tu inversión y maximiza beneficios
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Cierra el acuerdo, gestiona la reforma y el subarriendo desde nuestra plataforma segura.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Historias de éxito que inspiran
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Testimonial 1 - Propietaria */}
            <Card className="p-8 relative overflow-hidden">
              <CardContent className="pt-0">
                <div className="absolute top-4 right-4 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                  +40% ingresos
                </div>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Building className="h-8 w-8 text-primary" />
                </div>
                <p className="text-muted-foreground mb-6 italic">
                  "Tenía un piso antiguo heredado que solo me daba gastos. Con Wivobe, en menos de un mes encontré un inversor que lo reformó por completo y ahora recibo un alquiler un 40% superior al de mercado, sin mover un dedo. ¡Es increíble!"
                </p>
                <div className="flex items-center space-x-3 border-t pt-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-primary font-semibold">LG</span>
                  </div>
                  <div>
                    <div className="font-semibold">Lucía G.</div>
                    <div className="text-sm text-muted-foreground">
                      Propietaria en Madrid
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Testimonial 2 - Inversor */}
            <Card className="p-8 relative overflow-hidden">
              <CardContent className="pt-0">
                <div className="absolute top-4 right-4 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                  ROI: 15.2%
                </div>
                <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mb-4">
                  <TrendingUp className="h-8 w-8 text-secondary" />
                </div>
                <p className="text-muted-foreground mb-6 italic">
                  "Wivobe ha cambiado mi forma de invertir. Antes perdía meses buscando y analizando propiedades. Ahora accedo a un flujo constante de proyectos verificados con todo el análisis de rentabilidad ya hecho. Mi último proyecto ha superado el 15% de ROI."
                </p>
                <div className="flex items-center space-x-3 border-t pt-4">
                  <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                    <span className="text-secondary font-semibold">JM</span>
                  </div>
                  <div>
                    <div className="font-semibold">Javier M.</div>
                    <div className="text-sm text-muted-foreground">
                      Inversor Inmobiliario
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-r from-primary to-primary/80 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ¿Listo para dar el siguiente paso?
          </h2>
          <p className="text-xl mb-8 text-white/90">
            Únete a una comunidad que está redefiniendo la inversión y la rentabilidad inmobiliaria en España. Elige tu camino y empieza a ganar.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="secondary"
              className="px-8 py-3 text-lg"
              onClick={() => (window.location.href = "/login")}
            >
              Soy Propietario
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="px-8 py-3 text-lg bg-white text-primary border-white hover:bg-primary hover:text-white"
              onClick={() => (window.location.href = "/login")}
            >
              Soy Inversor
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
