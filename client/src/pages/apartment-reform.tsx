import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { PropertyWithAll } from "@shared/schema";
import { 
  ArrowLeft, 
  MapPin, 
  Maximize, 
  Bed, 
  Bath, 
  Euro, 
  CheckCircle, 
  MessageCircle, 
  Heart,
  Star,
  Calendar,
  Eye,
  TrendingUp,
  Calculator,
  Building,
  Home as HomeIcon,
  Wrench,
  ShieldCheck,
  Users,
  Award,
  Phone,
  Mail,
  Clock,
  AlertCircle,
  Zap,
  DollarSign,
  BarChart3,
  Shield,
  FileText,
  Camera,
  Video,
  Ruler
} from "lucide-react";

export default function ApartmentReform() {
  const { id } = useParams<{ id: string }>();
  const [location] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactMessage, setContactMessage] = useState('');
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [proposalMessage, setProposalMessage] = useState('');
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');

  // Redirect to login-required if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/login-required";
      return;
    }
  }, [isAuthenticated, isLoading]);

  const { data: property, isLoading: propertyLoading } = useQuery<PropertyWithAll>({
    queryKey: ['/api/properties', id],
    enabled: !!id && !!isAuthenticated,
    retry: false,
  });

  const { data: favoriteStatus } = useQuery<{ isFavorite: boolean }>({
    queryKey: ['/api/favorites', id, 'check'],
    enabled: !!id && !!user,
    retry: false,
  });

  const contactMutation = useMutation({
    mutationFn: async (data: { message: string; contactType: 'phone' | 'email' | 'message' }) => {
      await apiRequest('POST', '/api/contact-owner', {
        propertyId: id,
        ...data,
      });
    },
    onSuccess: () => {
      toast({
        title: "Mensaje enviado",
        description: "Tu mensaje ha sido enviado al propietario. Te contactarán pronto.",
      });
      setShowContactForm(false);
      setContactMessage('');
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        setTimeout(() => {
          window.location.href = "/login-required";
        }, 100);
        return;
      }
      toast({
        title: "Error",
        description: "No se pudo enviar el mensaje. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const proposalMutation = useMutation({
    mutationFn: async (data: { message: string; investmentAmount?: string; expectedReturn?: string }) => {
      await apiRequest('POST', '/api/proposals', {
        propertyId: id,
        ...data,
      });
    },
    onSuccess: () => {
      toast({
        title: "Propuesta de inversión enviada",
        description: "Tu propuesta ha sido enviada al propietario para evaluación.",
      });
      setShowProposalForm(false);
      setProposalMessage('');
      setInvestmentAmount('');
      setExpectedReturn('');
      queryClient.invalidateQueries({ queryKey: ['/api/properties', id] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        setTimeout(() => {
          window.location.href = "/login-required";
        }, 100);
        return;
      }
      toast({
        title: "Error",
        description: "No se pudo enviar la propuesta. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (favoriteStatus?.isFavorite) {
        await apiRequest('DELETE', `/api/favorites/${id}`);
      } else {
        await apiRequest('POST', '/api/favorites', { propertyId: id });
      }
    },
    onSuccess: () => {
      toast({
        title: favoriteStatus?.isFavorite ? "Eliminado de favoritos" : "Añadido a favoritos",
        description: favoriteStatus?.isFavorite 
          ? "La propiedad ha sido eliminada de tus favoritos."
          : "La propiedad ha sido añadida a tus favoritos.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/favorites', id, 'check'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        setTimeout(() => {
          window.location.href = "/login-required";
        }, 100);
        return;
      }
      toast({
        title: "Error",
        description: "No se pudo actualizar favoritos.",
        variant: "destructive",
      });
    },
  });

  const handleContactOwner = (contactType: 'phone' | 'email' | 'message') => {
    if (contactType === 'phone') {
      // Simulate phone call
      toast({
        title: "Llamada iniciada",
        description: "Conectando con el propietario...",
      });
      // In a real app, this would initiate a call through the app
      return;
    }
    
    if (contactType === 'email') {
      setContactMessage(`Hola ${property?.owner.firstName}, estoy interesado en su propiedad "${property?.title}". Me gustaría obtener más información sobre las posibilidades de reforma y inversión.`);
    }
    
    setShowContactForm(true);
  };

  const handleSendContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) {
      toast({
        title: "Error",
        description: "El mensaje es obligatorio.",
        variant: "destructive",
      });
      return;
    }

    contactMutation.mutate({
      message: contactMessage,
      contactType: 'message',
    });
  };

  const handleSendProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalMessage.trim()) {
      toast({
        title: "Error",
        description: "El mensaje de la propuesta es obligatorio.",
        variant: "destructive",
      });
      return;
    }

    proposalMutation.mutate({
      message: proposalMessage,
      investmentAmount: investmentAmount || undefined,
      expectedReturn: expectedReturn || undefined,
    });
  };

  const calculatePotentialReturn = () => {
    if (!property) return null;
    const monthlyRent = Number(property.expectedRent);
    const yearlyRent = monthlyRent * 12;
    const estimatedReformCost = property.surface * 600; // Estimación 600€/m²
    const totalInvestment = estimatedReformCost;
    const roi = ((yearlyRent / totalInvestment) * 100);
    
    return {
      monthlyRent,
      yearlyRent,
      estimatedReformCost,
      totalInvestment,
      roi
    };
  };

  if (isLoading || propertyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando detalles del apartamento...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-4">Propiedad no encontrada</h2>
          <p className="text-muted-foreground mb-8">
            La propiedad que buscas no existe o ha sido eliminada.
          </p>
          <Link href="/properties">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a propiedades
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const potentialReturn = calculatePotentialReturn();
  const canSendProposal = user?.userType === 'investor' && property.ownerId !== user.id;

  return (
    <Layout>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with breadcrumb */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
            <Link href="/properties" className="hover:text-foreground">Propiedades</Link>
            <span>/</span>
            <span>Apartamento para Reforma Integral</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-property-title">
                {property.title}
              </h1>
              <div className="flex items-center space-x-4 text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{property.address}, {property.city}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Eye className="h-4 w-4" />
                  <span>{property.views || 0} visualizaciones</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                <Wrench className="h-3 w-3 mr-1" />
                Para Reforma Integral
              </Badge>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <ShieldCheck className="h-3 w-3 mr-1" />
                Verificado
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Property Images */}
            <Card>
              <CardContent className="p-0">
                <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                  {property.images && property.images.length > 0 ? (
                    <img 
                      src={property.images[0]} 
                      alt={property.title}
                      className="w-full h-full object-cover"
                      data-testid="img-property-main"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Camera className="h-16 w-16 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => favoriteMutation.mutate()}
                      disabled={favoriteMutation.isPending}
                      data-testid="button-toggle-favorite"
                    >
                      <Heart className={`h-4 w-4 ${favoriteStatus?.isFavorite ? 'fill-current text-red-500' : ''}`} />
                    </Button>
                  </div>
                </div>
                
                {/* Image gallery preview */}
                {property.images && property.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2 p-4">
                    {property.images.slice(1, 5).map((image, index) => (
                      <div key={index} className="aspect-square bg-muted rounded overflow-hidden">
                        <img 
                          src={image} 
                          alt={`${property.title} ${index + 2}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Property Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building className="h-5 w-5" />
                  <span>Características del Apartamento</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center p-4 bg-muted/30 rounded-lg">
                    <Ruler className="h-8 w-8 text-primary mx-auto mb-2" />
                    <p className="font-bold text-xl">{property.surface} m²</p>
                    <p className="text-sm text-muted-foreground">Superficie total</p>
                  </div>
                  <div className="text-center p-4 bg-muted/30 rounded-lg">
                    <Bed className="h-8 w-8 text-primary mx-auto mb-2" />
                    <p className="font-bold text-xl">{property.bedrooms}</p>
                    <p className="text-sm text-muted-foreground">Dormitorios</p>
                  </div>
                  <div className="text-center p-4 bg-muted/30 rounded-lg">
                    <Bath className="h-8 w-8 text-primary mx-auto mb-2" />
                    <p className="font-bold text-xl">{property.bathrooms}</p>
                    <p className="text-sm text-muted-foreground">Baños</p>
                  </div>
                  <div className="text-center p-4 bg-muted/30 rounded-lg">
                    <Euro className="h-8 w-8 text-primary mx-auto mb-2" />
                    <p className="font-bold text-xl">{property.expectedRent}€</p>
                    <p className="text-sm text-muted-foreground">Renta esperada/mes</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold text-lg mb-4">Descripción de la Propiedad</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {property.description || "Excelente oportunidad de inversión para reforma integral. Este apartamento ofrece un gran potencial de rentabilidad en una ubicación privilegiada."}
                  </p>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold text-lg mb-4 flex items-center space-x-2">
                    <Wrench className="h-5 w-5" />
                    <span>Información de Reforma</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Estado Actual</h4>
                      <p className="text-sm text-muted-foreground">
                        Propiedad para reforma integral. Requiere actualización completa de instalaciones, 
                        cocina, baños y acabados.
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Potencial Post-Reforma</h4>
                      <p className="text-sm text-muted-foreground">
                        Apartamento moderno y funcional en zona premium con alta demanda de alquiler.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Investment Calculator */}
            {potentialReturn && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Calculator className="h-5 w-5" />
                    <span>Calculadora de Inversión</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-medium">Costos Estimados</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Costo de reforma estimado:</span>
                          <span className="font-medium">{potentialReturn.estimatedReformCost.toLocaleString()}€</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Inversión total estimada:</span>
                          <span className="font-medium">{potentialReturn.totalInvestment.toLocaleString()}€</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-medium">Retorno Proyectado</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Renta mensual esperada:</span>
                          <span className="font-medium text-green-600">{potentialReturn.monthlyRent.toLocaleString()}€</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Renta anual esperada:</span>
                          <span className="font-medium text-green-600">{potentialReturn.yearlyRent.toLocaleString()}€</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">ROI estimado:</span>
                          <span className="font-bold text-green-600">{potentialReturn.roi.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <AlertCircle className="h-4 w-4 inline mr-1" />
                      Los cálculos son estimaciones basadas en promedios del mercado. 
                      Los costos reales pueden variar según el estado de la propiedad y las reformas necesarias.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Owner Info & Contact */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Propietario</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={property.owner.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"} 
                      alt={`${property.owner.firstName} ${property.owner.lastName}`}
                      className="w-12 h-12 rounded-full object-cover"
                      data-testid="img-owner-avatar"
                    />
                    <div>
                      <h4 className="font-semibold" data-testid="text-owner-name">
                        {property.owner.firstName} {property.owner.lastName}
                      </h4>
                      <p className="text-sm text-muted-foreground">Propietario verificado</p>
                      <div className="flex items-center space-x-1">
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-3 w-3 fill-current" />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground ml-1">5.0</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Contact Buttons */}
                  <div className="space-y-3">
                    <Button 
                      className="w-full" 
                      onClick={() => handleContactOwner('phone')}
                      data-testid="button-call-owner"
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Llamar Ahora
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleContactOwner('email')}
                      data-testid="button-email-owner"
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Enviar Email
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleContactOwner('message')}
                      data-testid="button-message-owner"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Mensaje Interno
                    </Button>
                  </div>

                  {/* Contact Form */}
                  {showContactForm && (
                    <form onSubmit={handleSendContact} className="space-y-4 border-t pt-4">
                      <div>
                        <Label htmlFor="contact-message">Tu mensaje</Label>
                        <Textarea
                          id="contact-message"
                          placeholder="Escribe tu mensaje aquí..."
                          value={contactMessage}
                          onChange={(e) => setContactMessage(e.target.value)}
                          className="mt-1"
                          rows={4}
                          data-testid="textarea-contact-message"
                        />
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          type="submit" 
                          disabled={contactMutation.isPending}
                          className="flex-1"
                          data-testid="button-send-contact"
                        >
                          {contactMutation.isPending ? "Enviando..." : "Enviar"}
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={() => setShowContactForm(false)}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>

              {/* Investment Proposal */}
              {canSendProposal && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <TrendingUp className="h-5 w-5" />
                      <span>Propuesta de Inversión</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!showProposalForm ? (
                      <Button 
                        className="w-full" 
                        onClick={() => setShowProposalForm(true)}
                        data-testid="button-show-proposal-form"
                      >
                        <DollarSign className="h-4 w-4 mr-2" />
                        Enviar Propuesta de Inversión
                      </Button>
                    ) : (
                      <form onSubmit={handleSendProposal} className="space-y-4">
                        <div>
                          <Label htmlFor="investment-amount">Monto de inversión (€)</Label>
                          <Input
                            id="investment-amount"
                            type="number"
                            placeholder="50000"
                            value={investmentAmount}
                            onChange={(e) => setInvestmentAmount(e.target.value)}
                            className="mt-1"
                            data-testid="input-investment-amount"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="expected-return">Retorno esperado (%)</Label>
                          <Input
                            id="expected-return"
                            type="number"
                            step="0.1"
                            placeholder="8.5"
                            value={expectedReturn}
                            onChange={(e) => setExpectedReturn(e.target.value)}
                            className="mt-1"
                            data-testid="input-expected-return"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="proposal-message">Mensaje de propuesta</Label>
                          <Textarea
                            id="proposal-message"
                            placeholder="Describe tu propuesta de inversión..."
                            value={proposalMessage}
                            onChange={(e) => setProposalMessage(e.target.value)}
                            className="mt-1"
                            rows={4}
                            data-testid="textarea-proposal-message"
                          />
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button 
                            type="submit" 
                            disabled={proposalMutation.isPending}
                            className="flex-1"
                            data-testid="button-send-proposal"
                          >
                            {proposalMutation.isPending ? "Enviando..." : "Enviar Propuesta"}
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={() => setShowProposalForm(false)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </form>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Property Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Estadísticas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Publicado:</span>
                    <span className="font-medium flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {property.createdAt ? new Date(property.createdAt).toLocaleDateString('es-ES') : 'No disponible'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Visualizaciones:</span>
                    <span className="font-medium flex items-center">
                      <Eye className="h-3 w-3 mr-1" />
                      {property.views || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Precio por m²:</span>
                    <span className="font-medium">
                      {(Number(property.expectedRent) / property.surface).toFixed(2)}€/m²
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="font-medium">Estado:</span>
                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                      Para Reforma
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

    </Layout>
  );
}