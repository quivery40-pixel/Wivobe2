import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  Menu,
  X,
  Plus,
  Calculator,
  FileText,
  Users,
  Handshake,
  Shield,
  Building,
  MapPin,
  Star,
  TrendingUp,
  Award,
  Euro,
  BarChart3,
  User,
  Settings,
  LogOut,
} from "lucide-react";

export default function NavbarConLogin() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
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

  return (
    <>
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <img
                  src="https://storage.googleapis.com/msgsndr/BAcNNFNCQAcoDFBAm29A/media/68c06068e7a3abbc5428093b.png"
                  alt="Wivobe Logo"
                  className="h-36 w-auto"
                />
              </div>

              {/* Navigation Menu */}
              <div className="hidden md:flex items-center space-x-6">
                {/* Inicio Button */}
                <Button
                  variant="ghost"
                  className="font-medium text-foreground hover:text-primary"
                  onClick={() => (window.location.href = "/")}
                >
                  Inicio
                </Button>
                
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
                            onClick={() => (window.location.href = "/publish")}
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
                            onClick={() => (window.location.href = "/owner-dashboard")}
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

                      {/* Column 3: Gestión de Propiedades */}
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Gestión de Propiedades
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/owner-dashboard")
                            }
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm">Panel de propietario</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/gestion-propiedades")
                            }
                          >
                            <Building className="h-4 w-4" />
                            <span className="text-sm">
                              Gestión de propiedades
                            </span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/reportes-rentabilidad")
                            }
                          >
                            <TrendingUp className="h-4 w-4" />
                            <span className="text-sm">
                              Reportes de rentabilidad
                            </span>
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
                          Herramientas y Formación
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/centro-formacion")
                            }
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">Centro de formación</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/calculadora-roi")
                            }
                          >
                            <Calculator className="h-4 w-4" />
                            <span className="text-sm">Calculadora de ROI</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/investor-dashboard")
                            }
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm">Panel de inversor</span>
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

                  <div className="absolute top-full left-0 mt-1 w-[400px] bg-white border border-gray-200 rounded-lg shadow-lg z-50 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="p-6">
                      <h3 className="font-semibold text-foreground mb-4 text-sm">
                        Categorías del Blog
                      </h3>
                      <div className="space-y-3">
                        <div
                          className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                          onClick={() =>
                            (window.location.href = "/blog?category=inversion")
                          }
                        >
                          <TrendingUp className="h-4 w-4" />
                          <span className="text-sm">Consejos de inversión</span>
                        </div>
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
                            (window.location.href = "/blog?category=tendencias")
                          }
                        >
                          <TrendingUp className="h-4 w-4" />
                          <span className="text-sm">Tendencias del mercado</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile menu buttons */}
            <div className="md:hidden flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMobileProfileOpen(!mobileProfileOpen);
                  setMobileMenuOpen(false);
                }}
                data-testid="button-mobile-profile"
              >
                <User className="h-6 w-6" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(!mobileMenuOpen);
                  setMobileProfileOpen(false);
                }}
                data-testid="button-mobile-menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </Button>
            </div>

            {/* Desktop: User Profile Menu */}
            <div className="hidden md:flex items-center space-x-4 relative z-[60]">
              <div className="relative group">
                <Button
                  variant="ghost"
                  className="font-medium text-foreground hover:text-primary flex items-center space-x-2"
                  data-testid="button-user-menu"
                >
                  <User className="h-5 w-5" />
                  <span>{user?.firstName || user?.email?.split('@')[0] || 'Usuario'}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>

                {/* User Dropdown Menu */}
                <div className="absolute top-full right-0 mt-1 w-[250px] bg-white border border-gray-200 rounded-lg shadow-lg z-[70] invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                  <div className="p-4 border-b border-gray-200">
                    <p className="font-semibold text-sm text-foreground">
                      {user?.firstName && user?.lastName 
                        ? `${user.firstName} ${user.lastName}` 
                        : user?.firstName || user?.email?.split('@')[0] || 'Usuario'}
                    </p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <div className="p-2">
                    <div
                      className="flex items-center space-x-3 px-3 py-2 text-sm text-foreground hover:bg-gray-100 rounded cursor-pointer"
                      onClick={() => {
                        if (user?.userType === 'investor') {
                          window.location.href = "/investor-dashboard";
                        } else if (user?.userType === 'owner') {
                          window.location.href = "/owner-dashboard";
                        }
                      }}
                      data-testid="button-my-account"
                    >
                      <User className="h-4 w-4" />
                      <span>Mi cuenta</span>
                    </div>
                    <div
                      className="flex items-center space-x-3 px-3 py-2 text-sm text-foreground hover:bg-gray-100 rounded cursor-pointer"
                      onClick={() => {
                        window.location.href = "/settings";
                      }}
                      data-testid="button-settings"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Configuración</span>
                    </div>
                    <div className="border-t border-gray-200 my-2"></div>
                    <div
                      className="flex items-center space-x-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      onClick={async () => {
                        try {
                          await fetch('/api/auth/logout', { 
                            method: 'POST',
                            credentials: 'include' 
                          });
                          window.location.href = "/";
                        } catch (error) {
                          console.error('Logout error:', error);
                          window.location.href = "/";
                        }
                      }}
                      data-testid="button-logout"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Cerrar sesión</span>
                    </div>
                  </div>
                </div>
              </div>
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
              className="h-28 w-auto"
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
              {/* Inicio Button */}
              <div className="border-b border-border">
                <div
                  onClick={() => {
                    window.location.href = "/";
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-between py-4 cursor-pointer"
                  data-testid="button-inicio-mobile"
                >
                  <h3 className="font-bold text-lg text-primary">Inicio</h3>
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>

              {/* Propietarios Section */}
              <div className="border-b border-border">
                <div
                  className="flex items-center justify-between py-4 cursor-pointer"
                  onClick={() => toggleSection("propietarios")}
                >
                  <h3 className="font-bold text-lg text-primary">Propietarios</h3>
                  <ChevronDown
                    className={`h-5 w-5 transform transition-transform ${
                      expandedSections.propietarios ? "rotate-180" : ""
                    }`}
                  />
                </div>
                {expandedSections.propietarios && (
                  <div className="pb-4 pl-4 space-y-2">
                    <div
                      onClick={() => {
                        window.location.href = "/publish";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Plus className="h-4 w-4 mr-3" />
                      Publicar tu anuncio gratis
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/valorar-propiedad";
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
                        window.location.href = "/owner-dashboard";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <Handshake className="h-4 w-4 mr-3" />
                      Revisar propuestas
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
                  <h3 className="font-bold text-lg text-primary">Buscar Casa</h3>
                  <ChevronDown
                    className={`h-5 w-5 transform transition-transform ${
                      expandedSections.buscarCasa ? "rotate-180" : ""
                    }`}
                  />
                </div>
                {expandedSections.buscarCasa && (
                  <div className="pb-4 pl-4 space-y-2">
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
                  <ChevronDown
                    className={`h-5 w-5 transform transition-transform ${
                      expandedSections.inversores ? "rotate-180" : ""
                    }`}
                  />
                </div>
                {expandedSections.inversores && (
                  <div className="pb-4 pl-4 space-y-2">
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
                        window.location.href = "/centro-formacion";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <FileText className="h-4 w-4 mr-3" />
                      Centro de formación
                    </div>
                    <div
                      onClick={() => {
                        window.location.href = "/investor-dashboard";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <BarChart3 className="h-4 w-4 mr-3" />
                      Panel de inversor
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
                  <ChevronDown
                    className={`h-5 w-5 transform transition-transform ${
                      expandedSections.blog ? "rotate-180" : ""
                    }`}
                  />
                </div>
                {expandedSections.blog && (
                  <div className="pb-4 pl-4 space-y-2">
                    <div
                      onClick={() => {
                        window.location.href = "/blog?category=inversion";
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center text-sm text-blue-600 py-2"
                    >
                      <TrendingUp className="h-4 w-4 mr-3" />
                      Consejos de inversión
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
            </div>
          </div>
        </div>
      )}

      {/* Mobile Profile Dropdown */}
      {mobileProfileOpen && (
        <>
          {/* Backdrop overlay */}
          <div 
            className="md:hidden fixed inset-0 z-40 bg-black/20"
            onClick={() => setMobileProfileOpen(false)}
          />
          
          {/* Profile dropdown panel */}
          <div className="md:hidden fixed top-16 right-0 left-0 z-50 bg-white shadow-lg border-t border-border">
            {/* Profile Content */}
            <div className="p-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="font-semibold text-sm text-foreground">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user?.firstName || user?.email?.split('@')[0] || 'Usuario'}
                </p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              
              <div className="space-y-1">
                <div
                  onClick={() => {
                    if (user?.userType === 'investor') {
                      window.location.href = "/investor-dashboard";
                    } else if (user?.userType === 'owner') {
                      window.location.href = "/owner-dashboard";
                    }
                    setMobileProfileOpen(false);
                  }}
                  className="flex items-center text-sm text-foreground py-3 px-3 hover:bg-gray-100 rounded cursor-pointer"
                  data-testid="button-my-account-mobile"
                >
                  <User className="h-5 w-5 mr-3" />
                  Mi cuenta
                </div>
                <div
                  onClick={() => {
                    window.location.href = "/settings";
                    setMobileProfileOpen(false);
                  }}
                  className="flex items-center text-sm text-foreground py-3 px-3 hover:bg-gray-100 rounded cursor-pointer"
                  data-testid="button-settings-mobile"
                >
                  <Settings className="h-5 w-5 mr-3" />
                  Configuración
                </div>
                <div
                  onClick={async () => {
                    try {
                      await fetch('/api/auth/logout', { 
                        method: 'POST',
                        credentials: 'include' 
                      });
                      window.location.href = "/";
                    } catch (error) {
                      console.error('Logout error:', error);
                      window.location.href = "/";
                    }
                  }}
                  className="flex items-center text-sm text-red-600 py-3 px-3 hover:bg-red-50 rounded cursor-pointer border-t border-gray-200 mt-2 pt-3"
                  data-testid="button-logout-mobile"
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  Cerrar sesión
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}