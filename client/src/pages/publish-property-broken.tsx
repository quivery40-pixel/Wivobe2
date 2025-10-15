import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import NavbarConLogin from "@/components/navbar_conlogin";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import ImageUpload from "@/components/image-upload";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Calculator,
  FileText,
  Handshake,
  Shield,
  Settings,
  BarChart3,
  Building2,
  Menu,
  X,
  Users,
  Award,
  Euro,
  Building,
  Star,
  MapPin,
  TrendingUp
} from "lucide-react";

interface PropertyFormData {
  title: string;
  description: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  surface: string;
  bedrooms: string;
  bathrooms: string;
  currentState: string;
  expectedRent: string;
  images: string[];
}

export default function PublishProperty() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    propietarios: false,
    buscarCasa: false,
    inversores: false,
    blog: false,
    propietariosPublicar: false,
    propietariosConectar: false,
    propietariosGestion: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section as keyof typeof prev],
    }));
  };

  const [formData, setFormData] = useState<PropertyFormData>({
    title: '',
    description: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'España',
    surface: '',
    bedrooms: '',
    bathrooms: '',
    currentState: '',
    expectedRent: '',
    images: [],
  });

  const createPropertyMutation = useMutation({
    mutationFn: async (data: PropertyFormData) => {
      const payload = {
        ...data,
        surface: parseInt(data.surface),
        bedrooms: parseInt(data.bedrooms),
        bathrooms: parseInt(data.bathrooms),
        expectedRent: parseFloat(data.expectedRent),
      };
      await apiRequest('POST', '/api/properties', payload);
    },
    onSuccess: () => {
      toast({
        title: "Propiedad publicada",
        description: "Tu propiedad ha sido publicada con éxito.",
      });
      setLocation('/owner-dashboard');
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "No se pudo publicar la propiedad. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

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

    if (!isLoading && user && user.userType !== 'owner') {
      toast({
        title: "Acceso denegado",
        description: "Solo los propietarios pueden publicar propiedades.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const handleInputChange = (field: keyof PropertyFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImagesChange = (images: string[]) => {
    setFormData(prev => ({ ...prev, images }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.title || !formData.address || !formData.city || !formData.surface || 
        !formData.bedrooms || !formData.bathrooms || !formData.currentState || !formData.expectedRent) {
      toast({
        title: "Error",
        description: "Por favor, completa todos los campos obligatorios.",
        variant: "destructive",
      });
      return;
    }

    createPropertyMutation.mutate(formData);
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <img
                  src="https://storage.googleapis.com/msgsndr/BAcNNFNCQAcoDFBAm29A/media/68c06068e7a3abbc5428093b.png"
                  alt="Wivobe Logo"
                  className="h-24 w-auto"
                />
              </div>

              {/* Navigation Menu */}
              <div className="hidden md:flex items-center space-x-6">
                {/* Propietarios Dropdown Menu */}
                <div className="relative group">
                  <Button
                    variant="ghost"
                    className="font-medium text-foreground hover:text-primary flex items-center space-x-1"
                    onClick={() => (window.location.href = "/propietarios")}
                  >
                    <span>Propietarios</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>

                  {/* Dropdown Menu */}
                  <div className="absolute top-full left-0 mt-1 w-[800px] bg-white border border-gray-200 rounded-lg shadow-lg z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="grid grid-cols-3 gap-6 p-6">
                      {/* Column 1: Publicar Propiedad */}
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Publicar Propiedad
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/login")}
                          >
                            <Plus className="h-4 w-4" />
                            <span className="text-sm">
                              Publicar tu anuncio gratis
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/valorar-propiedad")
                            }
                          >
                            <Calculator className="h-4 w-4" />
                            <span className="text-sm">
                              Valorar tu propiedad
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/guia-propietarios")
                            }
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">
                              Guía para propietarios
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/documentos-necesarios")
                            }
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">
                              Documentos necesarios
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Column 2: Conectar con Inversores */}
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Conectar con Inversores
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/buscar-inversores")
                            }
                          >
                            <Users className="h-4 w-4" />
                            <span className="text-sm">
                              Buscar inversores verificados
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/login")}
                          >
                            <Handshake className="h-4 w-4" />
                            <span className="text-sm">Revisar propuestas</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/crear-contrato")
                            }
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">
                              Crear contrato de alquiler
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/seguro-impago")
                            }
                          >
                            <Shield className="h-4 w-4" />
                            <span className="text-sm">
                              Seguro de impago de alquiler
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Column 3: Gestión de Propiedad */}
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Gestión de Propiedad
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/login")}
                          >
                            <Settings className="h-4 w-4" />
                            <span className="text-sm">
                              Área del propietario
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/calculadora-ingresos")
                            }
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm">
                              Calculadora de ingresos
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/seguimiento-reformas")
                            }
                          >
                            <Building2 className="h-4 w-4" />
                            <span className="text-sm">
                              Seguimiento de reformas
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/seguro-okupas")
                            }
                          >
                            <Shield className="h-4 w-4" />
                            <span className="text-sm">Seguro Anti Okupas</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Buscar Casa Dropdown Menu */}
                <div className="relative group">
                  <Button
                    variant="ghost"
                    className="font-medium text-foreground hover:text-primary flex items-center space-x-1"
                    onClick={() => (window.location.href = "/properties")}
                  >
                    <span>Buscar Casa</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>

                  <div className="absolute top-full left-0 mt-1 w-[600px] bg-white border border-gray-200 rounded-lg shadow-lg z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="grid grid-cols-2 gap-6 p-6">
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Buscar Propiedades
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/properties")
                            }
                          >
                            <Building className="h-4 w-4" />
                            <span className="text-sm">
                              Ver todas las propiedades
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/mapa-propiedades")
                            }
                          >
                            <MapPin className="h-4 w-4" />
                            <span className="text-sm">Mapa de propiedades</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href =
                                "/properties?featured=true")
                            }
                          >
                            <Star className="h-4 w-4" />
                            <span className="text-sm">
                              Propiedades destacadas
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Herramientas
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href =
                                "/calculadora-rentabilidad")
                            }
                          >
                            <Calculator className="h-4 w-4" />
                            <span className="text-sm">
                              Calculadora de rentabilidad
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/alertas-busqueda")
                            }
                          >
                            <Users className="h-4 w-4" />
                            <span className="text-sm">Alertas de búsqueda</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/guia-comprador")
                            }
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">Guía del comprador</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Inversores Dropdown Menu */}
                <div className="relative group">
                  <Button
                    variant="ghost"
                    className="font-medium text-foreground hover:text-primary flex items-center space-x-1"
                    onClick={() => (window.location.href = "/inversores")}
                  >
                    <span>Inversores</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>

                  <div className="absolute top-full left-0 mt-1 w-[600px] bg-white border border-gray-200 rounded-lg shadow-lg z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="grid grid-cols-2 gap-6 p-6">
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Oportunidades
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href =
                                "/properties?investor=true")
                            }
                          >
                            <TrendingUp className="h-4 w-4" />
                            <span className="text-sm">
                              Buscar oportunidades
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/casos-exito")
                            }
                          >
                            <Award className="h-4 w-4" />
                            <span className="text-sm">Casos de éxito</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href =
                                "/financiacion-inversores")
                            }
                          >
                            <Euro className="h-4 w-4" />
                            <span className="text-sm">
                              Financiación para inversores
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Herramientas
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/calculadora-roi")
                            }
                          >
                            <Calculator className="h-4 w-4" />
                            <span className="text-sm">Calculadora ROI</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/centro-formacion")
                            }
                          >
                            <Building2 className="h-4 w-4" />
                            <span className="text-sm">Centro de formación</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/analisis-mercado")
                            }
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm">Análisis de mercado</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Blog Dropdown Menu */}
                <div className="relative group">
                  <Button
                    variant="ghost"
                    className="font-medium text-foreground hover:text-primary flex items-center space-x-1"
                    onClick={() => (window.location.href = "/blog")}
                  >
                    <span>Blog</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>

                  <div className="absolute top-full left-0 mt-1 w-[600px] bg-white border border-gray-200 rounded-lg shadow-lg z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="grid grid-cols-2 gap-6 p-6">
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Contenido
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/blog")}
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">Últimas noticias</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/blog?category=guias")
                            }
                          >
                            <Building2 className="h-4 w-4" />
                            <span className="text-sm">Guías de inversión</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href =
                                "/blog?category=casos-exito")
                            }
                          >
                            <Award className="h-4 w-4" />
                            <span className="text-sm">Casos de éxito</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Análisis
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/blog?category=mercado")
                            }
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm">Análisis de mercado</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/blog?category=legal")
                            }
                          >
                            <Shield className="h-4 w-4" />
                            <span className="text-sm">Consejos legales</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href =
                                "/blog?category=tendencias")
                            }
                          >
                            <TrendingUp className="h-4 w-4" />
                            <span className="text-sm">
                              Tendencias del mercado
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="button-mobile-menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </Button>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => (window.location.href = "/login")}
                data-testid="button-login"
              >
                Iniciar Sesión
              </Button>
              <Button
                onClick={() => (window.location.href = "/login")}
                data-testid="button-register"
              >
                Registrarse
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-white">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <img
              src="https://storage.googleapis.com/msgsndr/BAcNNFNCQAcoDFBAm29A/media/68c06068e7a3abbc5428093b.png"
              alt="Wivobe Logo"
              className="h-8 w-auto"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          <div className="overflow-y-auto h-full pb-20">
            <div className="p-4 space-y-4">
              {/* Propietarios Section */}
              <div className="border-b border-border">
                <div
                  className="flex items-center justify-between py-4 cursor-pointer"
                  onClick={() => toggleSection("propietarios")}
                >
                  <h3 className="font-bold text-lg text-primary">
                    Propietarios
                  </h3>
                  {expandedSections.propietarios ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>

                {expandedSections.propietarios && (
                  <div className="pb-4 space-y-3">
                    {/* Publicar Propiedad */}
                    <div>
                      <div
                        className="flex items-center justify-between py-2 cursor-pointer ml-4"
                        onClick={() => toggleSection("propietariosPublicar")}
                      >
                        <h4 className="font-medium text-foreground">
                          Publicar Propiedad
                        </h4>
                        {expandedSections.propietariosPublicar ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      {expandedSections.propietariosPublicar && (
                        <div className="space-y-2 ml-8">
                          <div
                            onClick={() => {
                              window.location.href = "/login";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <Plus className="h-4 w-4 mr-3" />
                            Publicar tu anuncio gratis
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/calculadoras";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <Calculator className="h-4 w-4 mr-3" />
                            Valorar tu propiedad
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/guia-propietarios";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <FileText className="h-4 w-4 mr-3" />
                            Guía para propietarios
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/documentos-necesarios";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <FileText className="h-4 w-4 mr-3" />
                            Documentos necesarios
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Conectar con Inversores */}
                    <div>
                      <div
                        className="flex items-center justify-between py-2 cursor-pointer ml-4"
                        onClick={() => toggleSection("propietariosConectar")}
                      >
                        <h4 className="font-medium text-foreground">
                          Conectar con Inversores
                        </h4>
                        {expandedSections.propietariosConectar ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      {expandedSections.propietariosConectar && (
                        <div className="space-y-2 ml-8">
                          <div
                            onClick={() => {
                              window.location.href = "/buscar-inversores";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <Users className="h-4 w-4 mr-3" />
                            Buscar inversores verificados
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/login";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <Handshake className="h-4 w-4 mr-3" />
                            Revisar propuestas
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/crear-contrato";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <FileText className="h-4 w-4 mr-3" />
                            Crear contrato de alquiler
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/seguro-impago";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <Shield className="h-4 w-4 mr-3" />
                            Seguro de impago de alquiler
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Gestión de Propiedad */}
                    <div>
                      <div
                        className="flex items-center justify-between py-2 cursor-pointer ml-4"
                        onClick={() => toggleSection("propietariosGestion")}
                      >
                        <h4 className="font-medium text-foreground">
                          Gestión de Propiedad
                        </h4>
                        {expandedSections.propietariosGestion ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      {expandedSections.propietariosGestion && (
                        <div className="space-y-2 ml-8">
                          <div
                            onClick={() => {
                              window.location.href = "/login";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <Settings className="h-4 w-4 mr-3" />
                            Área del propietario
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/calculadora-ingresos";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <BarChart3 className="h-4 w-4 mr-3" />
                            Calculadora de ingresos
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/seguimiento-reformas";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <Building2 className="h-4 w-4 mr-3" />
                            Seguimiento de reformas
                          </div>
                          <div
                            onClick={() => {
                              window.location.href = "/seguro-okupas";
                              setMobileMenuOpen(false);
                            }}
                            className="flex items-center text-sm text-blue-600 py-2"
                          >
                            <Shield className="h-4 w-4 mr-3" />
                            Seguro Anti Okupas
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Buscar Casa Section */}
              <div className="border-b border-border">
                <div
                  className="flex items-center justify-between py-4 cursor-pointer"
                  onClick={() => toggleSection("buscarCasa")}
                >
                  <h3 className="font-bold text-lg text-primary">
                    Buscar Casa
                  </h3>
                  {expandedSections.buscarCasa ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>

                {expandedSections.buscarCasa && (
                  <div className="pb-4 space-y-2 ml-4">
                    <div
                      onClick={() => {
                        window.location.href = "/properties";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Building className="h-4 w-4 mr-3" />
                      Ver todas las propiedades
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/mapa-propiedades";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <MapPin className="h-4 w-4 mr-3" />
                      Mapa de propiedades
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/properties?featured=true";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Star className="h-4 w-4 mr-3" />
                      Propiedades destacadas
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/calculadora-rentabilidad";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Calculator className="h-4 w-4 mr-3" />
                      Calculadora de rentabilidad
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/alertas-busqueda";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Users className="h-4 w-4 mr-3" />
                      Alertas de búsqueda
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/guia-comprador";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <FileText className="h-4 w-4 mr-3" />
                      Guía del comprador
                    </div>
                  </div>
                )}
              </div>


              {/* Inversores Section */}
              <div className="border-b border-border">
                <div
                  className="flex items-center justify-between py-4 cursor-pointer"
                  onClick={() => toggleSection("inversores")}
                >
                  <h3 className="font-bold text-lg text-primary">Inversores</h3>
                  {expandedSections.inversores ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>

                {expandedSections.inversores && (
                  <div className="pb-4 space-y-2 ml-4">
                    <div
                      onClick={() => {
                        window.location.href = "/properties?investor=true";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <TrendingUp className="h-4 w-4 mr-3" />
                      Buscar oportunidades
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/casos-exito";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Award className="h-4 w-4 mr-3" />
                      Casos de éxito
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/financiacion-inversores";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Euro className="h-4 w-4 mr-3" />
                      Financiación para inversores
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/calculadora-roi";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Calculator className="h-4 w-4 mr-3" />
                      Calculadora ROI
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/centro-formacion";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Building2 className="h-4 w-4 mr-3" />
                      Centro de formación
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/analisis-mercado";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <BarChart3 className="h-4 w-4 mr-3" />
                      Análisis de mercado
                    </div>
                  </div>
                )}
              </div>

              {/* Blog Section */}
              <div className="border-b border-border">
                <div
                  className="flex items-center justify-between py-4 cursor-pointer"
                  onClick={() => toggleSection("blog")}
                >
                  <h3 className="font-bold text-lg text-primary">Blog</h3>
                  {expandedSections.blog ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>

                {expandedSections.blog && (
                  <div className="pb-4 space-y-2 ml-4">
                    <div
                      onClick={() => {
                        window.location.href = "/blog";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <FileText className="h-4 w-4 mr-3" />
                      Últimas noticias
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/blog?category=guias";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Building2 className="h-4 w-4 mr-3" />
                      Guías de inversión
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/blog?category=casos-exito";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Award className="h-4 w-4 mr-3" />
                      Casos de éxito
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/blog?category=mercado";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <BarChart3 className="h-4 w-4 mr-3" />
                      Análisis de mercado
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/blog?category=legal";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Shield className="h-4 w-4 mr-3" />
                      Consejos legales
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/blog?category=tendencias";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <TrendingUp className="h-4 w-4 mr-3" />
                      Tendencias del mercado
                    </div>
                  </div>
                )}
              </div>

              {/* Auth Buttons */}
              <div className="pt-4 space-y-3">
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => {
                    window.location.href = "/login";
                    setMobileMenuOpen(false);
                  }}
                >
                  Iniciar Sesión
                </Button>
                <Button
                  className="w-full"
                  onClick={() => {
                    window.location.href = "/login";
                    setMobileMenuOpen(false);
                  }}
                >
                  Registrarse
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-page-title">
            Publicar Nueva Propiedad
          </h1>
          <p className="text-muted-foreground">
            Completa la información de tu propiedad para conectar con inversores
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-foreground mb-6">Información Básica</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="title">Título de la propiedad *</Label>
                  <Input
                    id="title"
                    placeholder="Ej: Apartamento céntrico en Barcelona"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    required
                    data-testid="input-title"
                  />
                </div>
                
                <div>
                  <Label htmlFor="currentState">Estado actual *</Label>
                  <Select value={formData.currentState} onValueChange={(value) => handleInputChange('currentState', value)} required>
                    <SelectTrigger data-testid="select-state">
                      <SelectValue placeholder="Seleccionar estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="para-reformar">Para reformar</SelectItem>
                      <SelectItem value="buen-estado">Buen estado</SelectItem>
                      <SelectItem value="reformado">Reformado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Location */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-foreground mb-6">Ubicación</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="address">Dirección *</Label>
                  <Input
                    id="address"
                    placeholder="Calle, número..."
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    required
                    data-testid="input-address"
                  />
                </div>
                
                <div>
                  <Label htmlFor="city">Ciudad *</Label>
                  <Input
                    id="city"
                    placeholder="Barcelona, Madrid, Valencia..."
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    required
                    data-testid="input-city"
                  />
                </div>
                
                <div>
                  <Label htmlFor="postalCode">Código Postal</Label>
                  <Input
                    id="postalCode"
                    placeholder="08001"
                    value={formData.postalCode}
                    onChange={(e) => handleInputChange('postalCode', e.target.value)}
                    data-testid="input-postal-code"
                  />
                </div>
                
                <div>
                  <Label htmlFor="country">País</Label>
                  <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                    <SelectTrigger data-testid="select-country">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="España">España</SelectItem>
                      <SelectItem value="Portugal">Portugal</SelectItem>
                      <SelectItem value="Francia">Francia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Property Details */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-foreground mb-6">Detalles de la Propiedad</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="surface">Superficie (m²) *</Label>
                  <Input
                    id="surface"
                    type="number"
                    placeholder="80"
                    value={formData.surface}
                    onChange={(e) => handleInputChange('surface', e.target.value)}
                    required
                    data-testid="input-surface"
                  />
                </div>
                
                <div>
                  <Label htmlFor="bedrooms">Habitaciones *</Label>
                  <Select value={formData.bedrooms} onValueChange={(value) => handleInputChange('bedrooms', value)} required>
                    <SelectTrigger data-testid="select-bedrooms">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1</SelectItem>
                      <SelectItem value="2">2</SelectItem>
                      <SelectItem value="3">3</SelectItem>
                      <SelectItem value="4">4</SelectItem>
                      <SelectItem value="5">5+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="bathrooms">Baños *</Label>
                  <Select value={formData.bathrooms} onValueChange={(value) => handleInputChange('bathrooms', value)} required>
                    <SelectTrigger data-testid="select-bathrooms">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1</SelectItem>
                      <SelectItem value="2">2</SelectItem>
                      <SelectItem value="3">3</SelectItem>
                      <SelectItem value="4">4+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="mt-6">
                <Label htmlFor="expectedRent">Precio de alquiler esperado (€/mes) *</Label>
                <Input
                  id="expectedRent"
                  type="number"
                  placeholder="1200"
                  value={formData.expectedRent}
                  onChange={(e) => handleInputChange('expectedRent', e.target.value)}
                  required
                  data-testid="input-expected-rent"
                />
              </div>
            </CardContent>
          </Card>
          
          {/* Images */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-foreground mb-6">Imágenes de la Propiedad</h3>
              <ImageUpload 
                images={formData.images} 
                onChange={handleImagesChange}
                maxImages={10}
              />
            </CardContent>
          </Card>
          
          {/* Description */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-foreground mb-6">Descripción Detallada</h3>
              
              <Textarea
                rows={6}
                placeholder="Describe tu propiedad, su ubicación, características especiales, potencial de reforma, etc."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="resize-none"
                data-testid="textarea-description"
              />
              
              <p className="text-sm text-muted-foreground mt-2">
                Incluye información relevante para inversores: estado actual, reformas necesarias, potencial de mercado, etc.
              </p>
            </CardContent>
          </Card>
          
          {/* Submit */}
          <div className="flex justify-end space-x-4">
            <Button 
              type="button" 
              variant="outline"
              data-testid="button-save-draft"
            >
              Guardar Borrador
            </Button>
            <Button 
              type="submit"
              disabled={createPropertyMutation.isPending}
              data-testid="button-publish"
            >
              {createPropertyMutation.isPending ? 'Publicando...' : 'Publicar Propiedad'}
            </Button>
          </div>
        </form>
      </div>
      
      <Footer />
    </div>
  );
}
