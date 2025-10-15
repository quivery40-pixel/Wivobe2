import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { PropertyWithOwner, ProposalWithDetails } from "@shared/schema";
import { Link, useLocation } from "wouter";
import { 
  Home as HomeIcon, 
  Mail, 
  Eye, 
  Euro, 
  Plus, 
  MoreHorizontal, 
  Heart,
  CheckCircle,
  Clock,
  XCircle,
  ChevronDown,
  ChevronUp,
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
  Building,
  Star,
  MapPin,
  TrendingUp
} from "lucide-react";

export default function OwnerDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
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

  const { data: properties, isLoading: propertiesLoading } = useQuery<PropertyWithOwner[]>({
    queryKey: ['/api/users', user?.id, 'properties'],
    enabled: !!user?.id,
    retry: false,
  });

  const { data: proposals, isLoading: proposalsLoading } = useQuery<ProposalWithDetails[]>({
    queryKey: ['/api/proposals/received'],
    enabled: !!user?.id,
    retry: false,
  });

  const updateProposalMutation = useMutation({
    mutationFn: async ({ proposalId, status }: { proposalId: string; status: string }) => {
      await apiRequest('PUT', `/api/proposals/${proposalId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Propuesta actualizada",
        description: "El estado de la propuesta ha sido actualizado.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/proposals/received'] });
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
        description: "No se pudo actualizar la propuesta.",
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
        description: "Solo los propietarios pueden acceder a este panel.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const getStateColor = (state: string) => {
    switch (state) {
      case 'para-reformar':
        return 'bg-yellow-100 text-yellow-800';
      case 'buen-estado':
        return 'bg-green-100 text-green-800';
      case 'reformado':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStateLabel = (state: string) => {
    switch (state) {
      case 'para-reformar':
        return 'Para Reformar';
      case 'buen-estado':
        return 'Buen Estado';
      case 'reformado':
        return 'Reformado';
      default:
        return state;
    }
  };

  const getProposalStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProposalStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendiente';
      case 'accepted':
        return 'Aceptada';
      case 'rejected':
        return 'Rechazada';
      default:
        return status;
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
    </div>;
  }

  const stats = {
    activeProperties: properties?.filter(p => p.isActive)?.length || 0,
    totalProposals: proposals?.length || 0,
    totalViews: properties?.reduce((acc, p) => acc + (p.views || 0), 0) || 0,
    potentialIncome: properties?.reduce((acc, p) => acc + parseFloat(p.expectedRent), 0) || 0,
  };

  const recentProposals = proposals?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
      
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-page-title">
              Panel de Propietario
            </h1>
            <p className="text-muted-foreground">
              Gestiona tus propiedades y propuestas recibidas
            </p>
          </div>
          <Link href="/publish">
            <Button className="flex items-center space-x-2" data-testid="button-new-property">
              <Plus className="h-5 w-5" />
              <span>Nueva Propiedad</span>
            </Button>
          </Link>
        </div>
        
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Propiedades Activas</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-active-properties">
                    {stats.activeProperties}
                  </p>
                </div>
                <div className="bg-primary/10 rounded-full p-3">
                  <HomeIcon className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Propuestas Recibidas</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-proposals">
                    {stats.totalProposals}
                  </p>
                </div>
                <div className="bg-secondary/10 rounded-full p-3">
                  <Mail className="h-6 w-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Visualizaciones</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-views">
                    {stats.totalViews.toLocaleString()}
                  </p>
                </div>
                <div className="bg-green-100 rounded-full p-3">
                  <Eye className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Ingresos Potenciales</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-potential-income">
                    {stats.potentialIncome.toLocaleString()}€
                  </p>
                </div>
                <div className="bg-yellow-100 rounded-full p-3">
                  <Euro className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Properties Management */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* My Properties */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-foreground">Mis Propiedades</h3>
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40" data-testid="select-property-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      <SelectItem value="active">Activas</SelectItem>
                      <SelectItem value="paused">Pausadas</SelectItem>
                      <SelectItem value="with-proposals">Con propuestas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {propertiesLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse border border-border rounded-lg p-6">
                        <div className="flex items-center space-x-4">
                          <div className="w-20 h-14 bg-muted rounded-lg"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-muted rounded w-3/4"></div>
                            <div className="h-3 bg-muted rounded w-1/2"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : properties && properties.length > 0 ? (
                  <div className="space-y-4">
                    {properties.map((property) => (
                      <div key={property.id} className="border border-border rounded-lg p-6 hover:bg-muted/30 transition-colors">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-4">
                            <img 
                              src={property.images?.[0] || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=120&h=80"} 
                              alt={property.title}
                              className="w-20 h-14 rounded-lg object-cover"
                              data-testid={`img-property-${property.id}`}
                            />
                            <div>
                              <h4 className="font-semibold text-foreground" data-testid={`text-property-title-${property.id}`}>
                                {property.title}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                {property.surface}m² • {property.bedrooms} hab • {property.bathrooms} baños
                              </p>
                              <div className="flex items-center space-x-4 mt-1">
                                <span className="text-sm font-medium text-primary">
                                  {property.expectedRent}€/mes
                                </span>
                                <Badge className={getStateColor(property.currentState)}>
                                  {getStateLabel(property.currentState)}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {(proposals?.filter(p => p.propertyId === property.id)?.length || 0) > 0 && (
                              <Badge variant="destructive">
                                {proposals?.filter(p => p.propertyId === property.id)?.length || 0} propuestas
                              </Badge>
                            )}
                            <Button variant="ghost" size="sm" data-testid={`button-property-menu-${property.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span className="flex items-center space-x-1">
                              <Eye className="h-4 w-4" />
                              <span>{property.views || 0} vistas</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Heart className="h-4 w-4" />
                              <span>0 favoritos</span>
                            </span>
                            <span>Publicado {property.createdAt ? new Date(property.createdAt).toLocaleDateString() : 'N/A'}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Link href={`/properties/${property.id}`}>
                              <Button variant="ghost" size="sm" data-testid={`button-view-property-${property.id}`}>
                                Ver
                              </Button>
                            </Link>
                            <Button variant="ghost" size="sm" data-testid={`button-edit-property-${property.id}`}>
                              Editar
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground" data-testid="text-no-properties">
                      Aún no has publicado ninguna propiedad.
                    </p>
                    <Link href="/publish">
                      <Button className="mt-4" data-testid="button-publish-first-property">
                        Publicar primera propiedad
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Recent Proposals */}
          <div>
            <Card>
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold text-foreground mb-6">Propuestas Recientes</h3>
                
                {proposalsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse border border-border rounded-lg p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-muted rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-muted rounded w-3/4"></div>
                            <div className="h-3 bg-muted rounded w-1/2"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentProposals.length > 0 ? (
                  <div className="space-y-4">
                    {recentProposals.map((proposal) => (
                      <div key={proposal.id} className="border border-border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <img 
                              src={proposal.investor.profileImageUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"} 
                              alt={`${proposal.investor.firstName} ${proposal.investor.lastName}`}
                              className="w-10 h-10 rounded-full object-cover"
                              data-testid={`img-investor-${proposal.id}`}
                            />
                            <div>
                              <p className="font-medium text-foreground" data-testid={`text-investor-name-${proposal.id}`}>
                                {proposal.investor.firstName} {proposal.investor.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">Inversor verificado</p>
                            </div>
                          </div>
                          <Badge className={getProposalStatusColor(proposal.status)}>
                            {getProposalStatusLabel(proposal.status)}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3" data-testid={`text-proposal-message-${proposal.id}`}>
                          <strong>Propuesta:</strong> {proposal.message.substring(0, 100)}...
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            {proposal.createdAt ? new Date(proposal.createdAt).toLocaleDateString() : 'N/A'}
                          </span>
                          {proposal.status === 'pending' && (
                            <div className="flex items-center space-x-2">
                              <Button 
                                size="sm" 
                                onClick={() => updateProposalMutation.mutate({ proposalId: proposal.id, status: 'accepted' })}
                                disabled={updateProposalMutation.isPending}
                                data-testid={`button-accept-proposal-${proposal.id}`}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Aceptar
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => updateProposalMutation.mutate({ proposalId: proposal.id, status: 'rejected' })}
                                disabled={updateProposalMutation.isPending}
                                data-testid={`button-reject-proposal-${proposal.id}`}
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Rechazar
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground" data-testid="text-no-proposals">
                      No has recibido propuestas aún.
                    </p>
                  </div>
                )}
                
                {recentProposals.length > 0 && (
                  <Button variant="ghost" className="w-full mt-4 text-primary hover:text-primary/80" data-testid="button-view-all-proposals">
                    Ver todas las propuestas
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
