import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  TrendingUp,
  ShieldCheck,
  Users,
  Euro,
  Star,
  MapPin,
  Building,
  Award,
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
} from "lucide-react";

type Expanded = {
  propietarios: boolean;
  buscarCasa: boolean;
  inversores: boolean;
  blog: boolean;
  propietariosPublicar: boolean;
  propietariosConectar: boolean;
  propietariosGestion: boolean;
};

export default function NavigationMenu() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Expanded>({
    propietarios: false,
    buscarCasa: false,
    inversores: false,
    blog: false,
    propietariosPublicar: false,
    propietariosConectar: false,
    propietariosGestion: false,
  });

  const toggleSection = (section: keyof Expanded) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const logoUrl =
    "https://storage.googleapis.com/msgsndr/BAcNNFNCQAcoDFBAm29A/media/68c06068e7a3abbc5428093b.png";

  return (
    <>
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white border-b border-border shadow-sm overflow-visible">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left: logo + desktop menus */}
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                {/* Recomendado: altura más contenida para evitar saltos */}
                <img
                  src={logoUrl}
                  alt="Wivobe Logo"
                  className="h-36 md:h-12 w-auto"
                />
              </div>

              {/* DESKTOP MENUS */}
              <div className="hidden md:flex items-center space-x-6">
                {/* Inicio Button */}
                <Button
                  variant="ghost"
                  className="font-medium text-foreground hover:text-primary"
                  onClick={() => (window.location.href = "/")}
                >
                  Inicio
                </Button>
                
                {/* Propietarios */}
                <div className="relative group">
                  <Button
                    variant="ghost"
                    className="font-medium text-foreground hover:text-primary flex items-center space-x-1"
                    onClick={() => (window.location.href = "/propietarios")}
                  >
                    <span>Propietarios</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>

                  {/* Dropdown (bajar z para no tapar auth) */}
                  <div className="absolute top-full left-0 mt-1 w-[800px] bg-white border border-gray-200 rounded-lg shadow-lg z-40 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="grid grid-cols-3 gap-6 p-6">
                      {/* Col 1 */}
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
                            <span className="text-sm">Publicar tu anuncio gratis</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/valorar-propiedad")}
                          >
                            <Calculator className="h-4 w-4" />
                            <span className="text-sm">Valorar tu propiedad</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/guia-propietarios")}
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">Guía para propietarios</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/documentos-necesarios")}
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">Documentos necesarios</span>
                          </div>
                        </div>
                      </div>

                      {/* Col 2 */}
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Conectar con Inversores
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/buscar-inversores")}
                          >
                            <Users className="h-4 w-4" />
                            <span className="text-sm">Buscar inversores verificados</span>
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
                            onClick={() => (window.location.href = "/crear-contrato")}
                          >
                            <FileText className="h-4 w-4" />
                            <span className="text-sm">Crear contrato de alquiler</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/seguro-impago")}
                          >
                            <Shield className="h-4 w-4" />
                            <span className="text-sm">Seguro de impago de alquiler</span>
                          </div>
                        </div>
                      </div>

                      {/* Col 3 */}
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
                            <span className="text-sm">Área del propietario</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/calculadora-ingresos")}
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm">Calculadora de ingresos</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/seguimiento-reformas")}
                          >
                            <Building2 className="h-4 w-4" />
                            <span className="text-sm">Seguimiento de reformas</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/seguro-okupas")}
                          >
                            <Shield className="h-4 w-4" />
                            <span className="text-sm">Seguro Anti Okupas</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Buscar Casa */}
                <div className="relative group">
                  <Button
                    variant="ghost"
                    className="font-medium text-foreground hover:text-primary flex items-center space-x-1"
                    onClick={() => (window.location.href = "/properties")}
                  >
                    <span>Buscar Casa</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>

                  <div className="absolute top-full left-0 mt-1 w-[600px] bg-white border border-gray-200 rounded-lg shadow-lg z-40 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="grid grid-cols-2 gap-6 p-6">
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Buscar Propiedades
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/properties")}
                          >
                            <Building className="h-4 w-4" />
                            <span className="text-sm">Ver todas las propiedades</span>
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
                              (window.location.href = "/calculadora-rentabilidad")
                            }
                          >
                            <Calculator className="h-4 w-4" />
                            <span className="text-sm">Calculadora de rentabilidad</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/alertas-busqueda")}
                          >
                            <Users className="h-4 w-4" />
                            <span className="text-sm">Alertas de búsqueda</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Inversores */}
                <div className="relative group">
                  <Button
                    variant="ghost"
                    className="font-medium text-foreground hover:text-primary flex items-center space-x-1"
                    onClick={() => (window.location.href = "/inversores")}
                  >
                    <span>Inversores</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>

                  <div className="absolute top-full left-0 mt-1 w-[600px] bg-white border border-gray-200 rounded-lg shadow-lg z-40 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="grid grid-cols-2 gap-6 p-6">
                      <div>
                        <h3 className="font-semibold text-foreground mb-4 text-sm">
                          Oportunidades
                        </h3>
                        <div className="space-y-3">
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/properties?investor=true")
                            }
                          >
                            <TrendingUp className="h-4 w-4" />
                            <span className="text-sm">Buscar oportunidades</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/casos-exito")}
                          >
                            <Award className="h-4 w-4" />
                            <span className="text-sm">Casos de éxito</span>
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
                            onClick={() => (window.location.href = "/calculadora-roi")}
                          >
                            <Calculator className="h-4 w-4" />
                            <span className="text-sm">Calculadora ROI</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/analisis-mercado")}
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm">Análisis de mercado</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Blog */}
                <div className="relative group">
                  <Button
                    variant="ghost"
                    className="font-medium text-foreground hover:text-primary flex items-center space-x-1"
                    onClick={() => (window.location.href = "/blog")}
                  >
                    <span>Blog</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>

                  <div className="absolute top-full left-0 mt-1 w-[600px] bg-white border border-gray-200 rounded-lg shadow-lg z-40 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200">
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
                            onClick={() => (window.location.href = "/blog?category=guias")}
                          >
                            <Building2 className="h-4 w-4" />
                            <span className="text-sm">Guías de inversión</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() =>
                              (window.location.href = "/blog?category=casos-exito")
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
                            onClick={() => (window.location.href = "/blog?category=mercado")}
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="text-sm">Análisis de mercado</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/blog?category=legal")}
                          >
                            <Shield className="h-4 w-4" />
                            <span className="text-sm">Consejos legales</span>
                          </div>
                          <div
                            className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => (window.location.href = "/blog?category=tendencias")}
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
            </div>

            {/* Right: mobile menu button + desktop auth */}
            <div className="flex items-center gap-2">
              {/* Mobile burger */}
              <div className="md:hidden">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  data-testid="button-mobile-menu"
                >
                  {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
              </div>

              {/* Desktop Auth — SIEMPRE encima (z) */}
              <div className="hidden md:flex items-center space-x-4 relative z-[60]">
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
        </div>
      </nav>

      {/* MOBILE MENU (overlay) */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-white">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <img src={logoUrl} alt="Wivobe Logo" className="h-24 w-auto" />
            <Button variant="ghost" size="sm" onClick={() => setMobileMenuOpen(false)}>
              <X className="h-6 w-6" />
            </Button>
          </div>

          {/* Body + Sticky Auth Bar */}
          <div className="flex flex-col h-[calc(100%-64px)]">
            <div className="flex-1 overflow-y-auto">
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

                {/* Propietarios */}
                <div className="border-b border-border">
                  <div
                    className="flex items-center justify-between py-4 cursor-pointer"
                    onClick={() => toggleSection("propietarios")}
                  >
                    <h3 className="font-bold text-lg text-primary">Propietarios</h3>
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
                          <h4 className="font-medium text-foreground">Publicar Propiedad</h4>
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
                          <h4 className="font-medium text-foreground">Conectar con Inversores</h4>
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
                          <h4 className="font-medium text-foreground">Gestión de Propiedad</h4>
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

                {/* Buscar Casa */}
                <div className="border-b border-border">
                  <div
                    className="flex items-center justify-between py-4 cursor-pointer"
                    onClick={() => toggleSection("buscarCasa")}
                  >
                    <h3 className="font-bold text-lg text-primary">Buscar Casa</h3>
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

                {/* Inversores */}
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

                {/* Blog */}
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
              </div>
            </div>

            {/* Sticky auth bar at bottom (siempre visible) */}
            <div className="sticky bottom-0 bg-white border-t border-border p-4 space-y-3">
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
      )}
    </>
  );
}
