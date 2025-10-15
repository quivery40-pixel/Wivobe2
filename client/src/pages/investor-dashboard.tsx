import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Layout from "@/components/Layout";
import PropertyCard from "@/components/property-card";
import InvestorConversations from "@/components/InvestorConversations";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { PropertyWithOwner, ProposalWithDetails } from "@shared/schema";
import { Link, useLocation } from "wouter";
import {
  Send,
  Heart,
  CheckCircle,
  TrendingUp,
  Search,
  Bell,
  XCircle,
  Mail
} from "lucide-react";

/**
 * INVESTOR DASHBOARD — Mobile-first
 * Cambios clave:
 * - Contenedor principal con paddings reducidos en XS y crecientes en SM/MD.
 * - Header en columna en móvil (botón pasa abajo y ocupa ancho completo).
 * - Stats: 2 columnas en XS, 4 en MD; paddings más compactos en XS.
 * - Tabs con scroll horizontal en móvil (overflow-x-auto + no-scrollbar).
 * - Contenidos con grillas 1 col en XS; evito overflows y recortes.
 * - Tipografías escaladas (text-base en móvil, text-2xl/3xl solo en desktop).
 */

export default function InvestorDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'favorites' | 'proposals' | 'notifications' | 'messages'>('favorites');
  const queryClient = useQueryClient();

  const { data: favoriteProperties, isLoading: favoritesLoading } = useQuery<PropertyWithOwner[]>({
    queryKey: ['/api/favorites'],
    enabled: !!user?.id,
    retry: false,
  });

  const { data: sentProposals, isLoading: proposalsLoading } = useQuery<ProposalWithDetails[]>({
    queryKey: ['/api/proposals/sent'],
    enabled: !!user?.id,
    retry: false,
  });

  const { data: notifications, isLoading: notificationsLoading } = useQuery<Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }>>({
    queryKey: ['/api/notifications'],
    enabled: !!user?.id,
    retry: false,
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      await apiRequest('DELETE', `/api/favorites/${propertyId}`);
    },
    onSuccess: () => {
      toast({
        title: "Eliminado de favoritos",
        description: "La propiedad ha sido eliminada de tus favoritos.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/favorites'] });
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
        description: "No se pudo eliminar de favoritos.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const timeoutId = setTimeout(() => {
        if (!isAuthenticated) {
          toast({
            title: "Sesión expirada",
            description: "Volviendo a iniciar sesión...",
            variant: "destructive",
          });
          window.location.href = "/login";
        }
      }, 1500);
      return () => clearTimeout(timeoutId);
    }

    if (!isLoading && user && user.userType && user.userType !== 'investor') {
      toast({
        title: "Acceso denegado",
        description: "Solo los inversores pueden acceder a este panel.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-20 w-20 sm:h-32 sm:w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const stats = {
    sentProposals: sentProposals?.length || 0,
    favoriteProperties: favoriteProperties?.length || 0,
    acceptedProposals: sentProposals?.filter(p => p.status === 'accepted')?.length || 0,
    avgROI: 58,
  };


  return (
    <Layout>

      {/* Contenido principal */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:gap-0 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
          <div>
            <h1
              className="text-2xl sm:text-3xl font-bold text-foreground mb-1 sm:mb-2"
              data-testid="text-page-title"
            >
              Panel de Inversor
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Gestiona tus propuestas, favoritos y oportunidades de inversión
            </p>
          </div>

          <Link href="/properties">
            <Button
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2"
              data-testid="button-search-properties"
            >
              <Search className="h-5 w-5" />
              <span>Buscar Propiedades</span>
            </Button>
          </Link>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Propuestas Enviadas</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground" data-testid="text-sent-proposals">
                    {stats.sentProposals}
                  </p>
                </div>
                <div className="bg-primary/10 rounded-full p-2 sm:p-3">
                  <Send className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Propiedades Favoritas</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground" data-testid="text-favorite-properties">
                    {stats.favoriteProperties}
                  </p>
                </div>
                <div className="bg-red-100 rounded-full p-2 sm:p-3">
                  <Heart className="h-5 w-5 sm:h-6 sm:w-6 text-red-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Propuestas Aceptadas</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground" data-testid="text-accepted-proposals">
                    {stats.acceptedProposals}
                  </p>
                </div>
                <div className="bg-green-100 rounded-full p-2 sm:p-3">
                  <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">ROI Promedio</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground" data-testid="text-avg-roi">
                    {stats.avgROI}%
                  </p>
                </div>
                <div className="bg-yellow-100 rounded-full p-2 sm:p-3">
                  <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Card>
          <div className="border-b border-border">
            <nav className="flex items-center gap-4 sm:gap-8 px-3 sm:px-6 overflow-x-auto no-scrollbar">
              <button
                className={`py-3 sm:py-4 px-1 text-sm font-medium border-b-2 shrink-0 ${
                  activeTab === 'favorites'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setActiveTab('favorites')}
                data-testid="tab-favorites"
              >
                Favoritos
              </button>
              <button
                className={`py-3 sm:py-4 px-1 text-sm font-medium border-b-2 shrink-0 ${
                  activeTab === 'proposals'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setActiveTab('proposals')}
                data-testid="tab-proposals"
              >
                Mis Propuestas
              </button>
              <button
                className={`py-3 sm:py-4 px-1 text-sm font-medium border-b-2 shrink-0 ${
                  activeTab === 'notifications'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setActiveTab('notifications')}
                data-testid="tab-notifications"
              >
                Notificaciones
              </button>
              <button
                className={`py-3 sm:py-4 px-1 text-sm font-medium border-b-2 shrink-0 ${
                  activeTab === 'messages'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setActiveTab('messages')}
                data-testid="tab-messages"
              >
                Mensajes
              </button>
            </nav>
          </div>

          {/* FAVORITES */}
          {activeTab === 'favorites' && (
            <CardContent className="p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-4 sm:mb-6">
                Propiedades Favoritas
              </h3>

              {favoritesLoading ? (
                <div className="flex justify-center py-10 sm:py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : favoriteProperties && favoriteProperties.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  {favoriteProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onRemoveFavorite={() => removeFavoriteMutation.mutate(property.id)}
                      showRemoveFavorite={true}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 sm:py-12">
                  <Heart className="h-14 w-14 sm:h-16 sm:w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm sm:text-base text-muted-foreground mb-4" data-testid="text-no-favorites">
                    No tienes propiedades guardadas en favoritos aún.
                  </p>
                  <Link href="/properties">
                    <Button className="w-full sm:w-auto inline-flex items-center gap-2" data-testid="button-search-properties">
                      <Search className="h-5 w-5" />
                      <span>Buscar Propiedades</span>
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          )}

          {/* PROPOSALS */}
          {activeTab === 'proposals' && (
            <CardContent className="p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-4 sm:mb-6">
                Mis Propuestas
              </h3>

              {proposalsLoading ? (
                <div className="flex justify-center py-10 sm:py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : sentProposals && sentProposals.length > 0 ? (
                <div className="space-y-4 sm:space-y-5">
                  {sentProposals.map((proposal) => {
                    const created =
                      proposal.createdAt
                        ? new Date(proposal.createdAt as unknown as string)
                        : null;

                    return (
                      <Card key={proposal.id} className="border border-border">
                        <CardContent className="p-4 sm:p-6">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4 mb-3 sm:mb-4">
                            <div className="min-w-0">
                              <h4
                                className="font-semibold text-foreground text-base sm:text-lg mb-1 truncate"
                                data-testid={`text-proposal-property-${proposal.id}`}
                                title={proposal.property?.title || 'Propiedad'}
                              >
                                {proposal.property?.title || 'Propiedad'}
                              </h4>
                              <p className="text-xs sm:text-sm text-muted-foreground truncate">
                                {proposal.property?.address}
                              </p>
                            </div>
                            <Badge
                              variant={
                                proposal.status === 'accepted'
                                  ? 'default'
                                  : proposal.status === 'rejected'
                                  ? 'destructive'
                                  : 'secondary'
                              }
                              className="w-fit shrink-0"
                              data-testid={`badge-proposal-status-${proposal.id}`}
                            >
                              {proposal.status === 'pending'
                                ? 'Pendiente'
                                : proposal.status === 'accepted'
                                ? 'Aceptada'
                                : 'Rechazada'}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                            <div>
                              <p className="text-xs sm:text-sm text-muted-foreground">Oferta</p>
                              <p
                                className="font-semibold text-foreground text-sm sm:text-base"
                                data-testid={`text-proposal-amount-${proposal.id}`}
                              >
                                €{proposal.investmentAmount?.toLocaleString()}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm text-muted-foreground">Fecha</p>
                              <p className="font-semibold text-foreground text-sm sm:text-base">
                                {created ? created.toLocaleDateString() : 'N/A'}
                              </p>
                            </div>
                          </div>

                          {proposal.message && (
                            <div>
                              <p className="text-xs sm:text-sm text-muted-foreground mb-1 sm:mb-2">Mensaje</p>
                              <p
                                className="text-sm text-foreground break-words"
                                data-testid={`text-proposal-message-${proposal.id}`}
                              >
                                {proposal.message}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-10 sm:py-12">
                  <Mail className="h-14 w-14 sm:h-16 sm:w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm sm:text-base text-muted-foreground mb-4" data-testid="text-no-proposals">
                    No has enviado ninguna propuesta aún.
                  </p>
                  <Link href="/properties">
                    <Button className="w-full sm:w-auto inline-flex items-center gap-2" data-testid="button-search-properties">
                      <Search className="h-5 w-5" />
                      <span>Buscar Propiedades</span>
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <CardContent className="p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-4 sm:mb-6">
                Notificaciones
              </h3>

              {notificationsLoading ? (
                <div className="flex justify-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                </div>
              ) : notifications && notifications.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border ${
                        !notification.isRead ? 'bg-primary/5 border-primary/20' : 'border-border'
                      }`}
                    >
                      <div
                        className={`rounded-full p-2 shrink-0 ${
                          notification.type === 'proposal_accepted' ? 'bg-green-100' : 'bg-blue-100'
                        }`}
                      >
                        {notification.type === 'proposal_accepted' ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <Bell className="h-5 w-5 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-medium text-foreground text-sm sm:text-base truncate"
                          data-testid={`text-notification-title-${notification.id}`}
                          title={notification.title}
                        >
                          {notification.title}
                        </p>
                        <p
                          className="text-xs sm:text-sm text-muted-foreground break-words"
                          data-testid={`text-notification-message-${notification.id}`}
                        >
                          {notification.message}
                        </p>
                        <span className="text-[11px] sm:text-xs text-muted-foreground">
                          {new Date(notification.createdAt).toLocaleDateString()} · {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 sm:py-12">
                  <p className="text-sm sm:text-base text-muted-foreground" data-testid="text-no-notifications">
                    No tienes notificaciones pendientes.
                  </p>
                </div>
              )}
            </CardContent>
          )}

          {/* MESSAGES */}
          {activeTab === 'messages' && (
            <CardContent className="p-0 sm:p-6">
              {/* En móvil, deja que el hilo ocupe todo el ancho sin padding lateral */}
              <div className="px-3 py-4 sm:p-0">
                <InvestorConversations />
              </div>
            </CardContent>
          )}
        </Card>
      </div>

    </Layout>
  );
}
