import { useEffect, useState } from "react";
import { useParams, Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Layout from "@/components/Layout";
import ChatComponent from "@/components/chat-component";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  MessageCircle, 
  Heart,
  Star,
  Flag,
  Calendar,
  Eye,
  TrendingUp,
  Calculator,
  Building,
  Home as HomeIcon,
  Wrench,
} from "lucide-react";

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [openChat, setOpenChat] = useState(false);
  const [proposalMessage, setProposalMessage] = useState('');
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');

  const { data: property, isLoading: propertyLoading } = useQuery<PropertyWithAll>({
    queryKey: ['/api/properties', id],
    enabled: !!id,
    retry: false,
  });

  const { data: favoriteStatus } = useQuery<{ isFavorite: boolean }>({
    queryKey: ['/api/favorites', id, 'check'],
    enabled: !!id && !!user,
    retry: false,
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
        title: "Propuesta enviada",
        description: "Tu propuesta ha sido enviada al propietario.",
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

  // PropertyDetail is a public page - users can view without auth
  // Authentication is only required for actions like favorites and proposals

  const handleSubmitProposal = (e: React.FormEvent) => {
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

  if (isLoading || propertyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-4">Propiedad no encontrada</h1>
            <p className="text-muted-foreground mb-8">
              La propiedad que buscas no existe o ha sido eliminada.
            </p>
            <Link href="/properties">
              <Button>Volver a propiedades</Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const canSendProposal = user && user.userType === 'investor' && user.id !== property.ownerId;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/properties">
          <Button variant="ghost" className="mb-6 flex items-center space-x-2" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
            <span>Volver a propiedades</span>
          </Button>
        </Link>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="mb-8">
              {property.images && property.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 h-96">
                  <div className="col-span-2 md:col-span-1">
                    <img 
                      src={property.images[0] || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"} 
                      alt={property.title}
                      className="w-full h-full object-cover rounded-l-2xl"
                      data-testid="img-main-property"
                    />
                  </div>
                  <div className="grid grid-rows-2 gap-2">
                    <img 
                      src={property.images[1] || "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"} 
                      alt={`${property.title} - Image 2`}
                      className="w-full h-full object-cover rounded-tr-2xl"
                      data-testid="img-secondary-property-1"
                    />
                    <img 
                      src={property.images[2] || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"} 
                      alt={`${property.title} - Image 3`}
                      className="w-full h-full object-cover rounded-br-2xl"
                      data-testid="img-secondary-property-2"
                    />
                  </div>
                </div>
              ) : (
                <div className="h-96 bg-muted rounded-2xl flex items-center justify-center">
                  <p className="text-muted-foreground">No hay imágenes disponibles</p>
                </div>
              )}
            </div>
            
            <Card className="mb-8">
              <CardContent className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-property-title">
                      {property.title}
                    </h1>
                    <p className="text-muted-foreground flex items-center space-x-2">
                      <MapPin className="h-4 w-4" />
                      <span data-testid="text-property-address">
                        {property.address}, {property.city}
                      </span>
                    </p>
                  </div>
                  <Badge className={getStateColor(property.currentState)} data-testid="badge-property-state">
                    {getStateLabel(property.currentState)}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                  <div className="text-center">
                    <div className="bg-muted rounded-lg p-4 mb-2">
                      <Maximize className="h-6 w-6 text-foreground mx-auto" />
                    </div>
                    <p className="font-semibold text-foreground" data-testid="text-property-surface">{property.surface} m²</p>
                    <p className="text-sm text-muted-foreground">Superficie</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-muted rounded-lg p-4 mb-2">
                      <Bed className="h-6 w-6 text-foreground mx-auto" />
                    </div>
                    <p className="font-semibold text-foreground" data-testid="text-property-bedrooms">{property.bedrooms}</p>
                    <p className="text-sm text-muted-foreground">Habitaciones</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-muted rounded-lg p-4 mb-2">
                      <Bath className="h-6 w-6 text-foreground mx-auto" />
                    </div>
                    <p className="font-semibold text-foreground" data-testid="text-property-bathrooms">{property.bathrooms}</p>
                    <p className="text-sm text-muted-foreground">Baños</p>
                  </div>
                  <div className="text-center">
                    <div className="bg-muted rounded-lg p-4 mb-2">
                      <Euro className="h-6 w-6 text-foreground mx-auto" />
                    </div>
                    <p className="font-semibold text-foreground" data-testid="text-property-price">{property.expectedRent}€</p>
                    <p className="text-sm text-muted-foreground">/mes esperado</p>
                  </div>
                </div>
                
                {property.description && (
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold text-foreground mb-4">Descripción</h3>
                    <p className="text-muted-foreground leading-relaxed" data-testid="text-property-description">
                      {property.description}
                    </p>
                  </div>
                )}

                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Análisis de Inversión</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                        <h4 className="font-semibold">Potencial de Ingresos</h4>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Alquiler mensual esperado:</span>
                          <span className="font-medium">{property.expectedRent}€</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Ingresos anuales:</span>
                          <span className="font-medium">{(Number(property.expectedRent) * 12).toLocaleString()}€</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">€/m² mensual:</span>
                          <span className="font-medium">{(Number(property.expectedRent) / property.surface).toFixed(2)}€</span>
                        </div>
                      </div>
                    </Card>

                    <Card className="p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <Wrench className="h-5 w-5 text-blue-600" />
                        <h4 className="font-semibold">Estado de la Propiedad</h4>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Estado actual:</span>
                          <Badge className={getStateColor(property.currentState)}>
                            {getStateLabel(property.currentState)}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tipo de proyecto:</span>
                          <span className="font-medium">
                            {property.currentState === 'para-reformar' ? 'Reforma completa' : 
                             property.currentState === 'buen-estado' ? 'Mejoras menores' : 'Listo para alquilar'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tiempo estimado:</span>
                          <span className="font-medium">
                            {property.currentState === 'para-reformar' ? '3-6 meses' : 
                             property.currentState === 'buen-estado' ? '1-2 meses' : 'Inmediato'}
                          </span>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Detalles de Ubicación</h3>
                  <Card className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3">Dirección Completa</h4>
                        <div className="space-y-2 text-sm">
                          <p className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                            {property.address}
                          </p>
                          <p className="text-muted-foreground">
                            {property.city}, {property.postalCode}
                          </p>
                          <p className="text-muted-foreground">
                            {property.country}
                          </p>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-3">Información del Mercado</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Precio por m²:</span>
                            <span className="font-medium">{(Number(property.expectedRent) / property.surface).toFixed(2)}€/m²</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Zona:</span>
                            <span className="font-medium">{property.city}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Visualizaciones:</span>
                            <span className="font-medium flex items-center">
                              <Eye className="h-3 w-3 mr-1" />
                              {property.views || 0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-4">Características de la Propiedad</h3>
                  <Card className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div className="text-center">
                        <Building className="h-8 w-8 text-primary mx-auto mb-2" />
                        <p className="font-semibold">{property.surface} m²</p>
                        <p className="text-sm text-muted-foreground">Superficie total</p>
                      </div>
                      <div className="text-center">
                        <Bed className="h-8 w-8 text-primary mx-auto mb-2" />
                        <p className="font-semibold">{property.bedrooms}</p>
                        <p className="text-sm text-muted-foreground">Dormitorios</p>
                      </div>
                      <div className="text-center">
                        <Bath className="h-8 w-8 text-primary mx-auto mb-2" />
                        <p className="font-semibold">{property.bathrooms}</p>
                        <p className="text-sm text-muted-foreground">Baños</p>
                      </div>
                      <div className="text-center">
                        <HomeIcon className="h-8 w-8 text-primary mx-auto mb-2" />
                        <p className="font-semibold">{getStateLabel(property.currentState)}</p>
                        <p className="text-sm text-muted-foreground">Estado</p>
                      </div>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 mb-6">
                    <img 
                      src={property.owner.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"} 
                      alt={`${property.owner.firstName} ${property.owner.lastName}`}
                      className="w-12 h-12 rounded-full object-cover"
                      data-testid="img-owner-avatar"
                    />
                    <div>
                      <h4 className="font-semibold text-foreground" data-testid="text-owner-name">
                        {property.owner.firstName} {property.owner.lastName}
                      </h4>
                      <p className="text-sm text-muted-foreground">Propietario verificado</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-3 w-3 fill-current" />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">(4.9)</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-muted/50 rounded-lg p-4 mb-6">
                    <h5 className="font-semibold text-foreground mb-3 flex items-center">
                      <Calculator className="h-4 w-4 mr-2" />
                      Calculadora de Inversión
                    </h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Superficie:</span>
                        <span className="font-medium">{property.surface}m²</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Ingresos mensuales:</span>
                        <span className="font-medium text-green-600">{property.expectedRent}€</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Ingresos anuales:</span>
                        <span className="font-medium text-green-600">{(Number(property.expectedRent) * 12).toLocaleString()}€</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Rendimiento/m²:</span>
                        <span className="font-medium">{(Number(property.expectedRent) / property.surface).toFixed(2)}€/m²</span>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Visualizaciones:</span>
                        <span className="font-medium flex items-center">
                          <Eye className="h-3 w-3 mr-1" />
                          {property.views || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Publicado:</span>
                        <span className="font-medium flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {property.createdAt ? new Date(property.createdAt).toLocaleDateString('es-ES') : 'No disponible'}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-border pt-2">
                        <span className="text-foreground font-medium">Estado:</span>
                        <Badge className={getStateColor(property.currentState)}>
                          {getStateLabel(property.currentState)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {canSendProposal && !showProposalForm && (
                      <Button 
                        className="w-full" 
                        onClick={() => setOpenChat(true)}
                        data-testid="button-send-proposal"
                      >
                        Contactar Propietario
                      </Button>
                    )}
                    
                    {canSendProposal && (
                      <Button 
                        variant="outline"
                        className="w-full flex items-center justify-center space-x-2"
                        onClick={() => favoriteMutation.mutate()}
                        disabled={favoriteMutation.isPending}
                        data-testid="button-toggle-favorite"
                      >
                        <Heart className={`h-4 w-4 ${favoriteStatus?.isFavorite ? 'fill-current text-red-500' : ''}`} />
                        <span>
                          {favoriteStatus?.isFavorite ? 'Quitar de Favoritos' : 'Guardar en Favoritos'}
                        </span>
                      </Button>
                    )}
                    
                    {!canSendProposal && user?.id === property.ownerId && (
                      <p className="text-sm text-muted-foreground text-center">
                        Esta es tu propiedad
                      </p>
                    )}
                    
                    {!canSendProposal && user?.userType === 'owner' && user?.id !== property.ownerId && (
                      <p className="text-sm text-muted-foreground text-center">
                        Solo los inversores pueden enviar propuestas
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
              
              {canSendProposal && (
                <div className="mb-6">
                  <ChatComponent 
                    propertyId={property.id}
                    otherUser={property.owner}
                    isOwner={false}
                    initialOpen={openChat}
                  />
                </div>
              )}

              {showProposalForm && (
                <Card className="mb-6">
                  <CardContent className="p-6">
                    <h5 className="font-semibold text-foreground mb-4">Enviar Propuesta Formal</h5>
                    <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        💡 <strong>Tip:</strong> Antes de enviar una propuesta formal, puedes usar el chat para hacer preguntas específicas al propietario.
                      </p>
                    </div>
                    <form onSubmit={handleSubmitProposal} className="space-y-4">
                      <div>
                        <Label htmlFor="message">Mensaje de la Propuesta *</Label>
                        <Textarea
                          id="message"
                          placeholder="Describe tu propuesta de inversión, experiencia previa, y plan de reforma..."
                          value={proposalMessage}
                          onChange={(e) => setProposalMessage(e.target.value)}
                          rows={4}
                          required
                          data-testid="textarea-proposal-message"
                        />
                      </div>
                      <div>
                        <Label htmlFor="investment">Inversión Propuesta (€)</Label>
                        <Input
                          id="investment"
                          type="number"
                          placeholder="Ej: 50000"
                          value={investmentAmount}
                          onChange={(e) => setInvestmentAmount(e.target.value)}
                          data-testid="input-investment-amount"
                        />
                      </div>
                      <div>
                        <Label htmlFor="return">Retorno Esperado (€/mes)</Label>
                        <Input
                          id="return"
                          type="number"
                          placeholder="Ej: 1800"
                          value={expectedReturn}
                          onChange={(e) => setExpectedReturn(e.target.value)}
                          data-testid="input-expected-return"
                        />
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          type="submit" 
                          className="flex-1"
                          disabled={proposalMutation.isPending}
                          data-testid="button-submit-proposal"
                        >
                          {proposalMutation.isPending ? 'Enviando...' : 'Enviar Propuesta'}
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setShowProposalForm(false)}
                          data-testid="button-cancel-proposal"
                        >
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}
              
              <div className="text-center">
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  <Flag className="h-4 w-4 mr-2" />
                  Reportar propiedad
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
