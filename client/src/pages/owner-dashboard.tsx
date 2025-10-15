import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";

import Layout from "@/components/Layout";
import ContractAnalysis from "@/components/ContractAnalysis";
import OwnerConversations from "@/components/OwnerConversations";

import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { PropertyWithOwner, ProposalWithDetails } from "@shared/schema";

import {
  CheckCircle,
  Euro,
  Eye,
  Home as HomeIcon,
  Mail,
  MoreHorizontal,
  Plus,
  XCircle,
} from "lucide-react";

export default function OwnerDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: properties, isLoading: propertiesLoading } = useQuery<
    PropertyWithOwner[]
  >({
    queryKey: ["/api/users", user?.id, "properties"],
    enabled: !!user?.id,
    retry: false,
  });

  const { data: proposals, isLoading: proposalsLoading } = useQuery<
    ProposalWithDetails[]
  >({
    queryKey: ["/api/proposals/received"],
    enabled: !!user?.id,
    retry: false,
  });

  const updateProposalMutation = useMutation({
    mutationFn: async ({
      proposalId,
      status,
    }: {
      proposalId: string;
      status: string;
    }) => {
      await apiRequest("PUT", `/api/proposals/${proposalId}/status`, {
        status,
      });
    },
    onSuccess: () => {
      toast({
        title: "Propuesta actualizada",
        description: "El estado de la propuesta ha sido actualizado.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/proposals/received"] });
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

    if (!isLoading && user && user.userType && user.userType !== "owner") {
      toast({
        title: "Acceso denegado",
        description: "Solo los propietarios pueden acceder a este panel.",
        variant: "destructive",
      });
      setLocation("/");
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const getStateColor = (state: string) => {
    switch (state) {
      case "para-reformar":
        return "bg-yellow-100 text-yellow-800";
      case "buen-estado":
        return "bg-green-100 text-green-800";
      case "reformado":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStateLabel = (state: string) => {
    switch (state) {
      case "para-reformar":
        return "Para Reformar";
      case "buen-estado":
        return "Buen Estado";
      case "reformado":
        return "Reformado";
      default:
        return state;
    }
  };

  const getProposalStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getProposalStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendiente";
      case "accepted":
        return "Aceptada";
      case "rejected":
        return "Rechazada";
      default:
        return status;
    }
  };

  // ------- FIX: control de tabs + scroll al inicio para que "Resumen" siempre se vea -------
  const [tab, setTab] = useState<
    "overview" | "properties" | "contracts" | "messages"
  >("overview");

  const tabsListRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Al montar, fuerza scroll a la izquierda (en algunos navegadores arranca desplazado)
  useEffect(() => {
    if (tabsListRef.current) tabsListRef.current.scrollLeft = 0;
  }, []);

  // Cuando cambia el tab, desliza el contenedor para que el trigger activo quede visible
  useEffect(() => {
    const el = triggerRefs.current[tab];
    if (el) el.scrollIntoView({ inline: "start", block: "nearest" });
  }, [tab]);
  // -----------------------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary" />
      </div>
    );
  }

  const stats = {
    activeProperties: properties?.filter((p) => p.isActive)?.length || 0,
    totalProposals: proposals?.length || 0,
    totalViews: properties?.reduce((acc, p) => acc + (p.views || 0), 0) || 0,
    potentialIncome:
      properties?.reduce((acc, p) => acc + parseFloat(p.expectedRent), 0) || 0,
  };

  const recentProposals = proposals?.slice(0, 5) || [];

  return (
    <Layout>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1
              className="text-2xl sm:text-3xl font-bold text-foreground mb-1"
              data-testid="text-page-title"
            >
              Panel de Propietario
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Gestiona tus propiedades y propuestas recibidas
            </p>
          </div>

          <Button
            asChild
            size="sm"
            className="sm:size-default inline-flex items-center gap-2"
          >
            <Link href="/publish" data-testid="button-new-property">
              <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Nueva Propiedad</span>
            </Link>
          </Button>
        </div>

        {/* Tabs (scroll horizontal en móvil) con control y snap */}
        <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="space-y-6">
          {/* padding izquierdo extra + gap estable + scroll oculto + snap */}
          <TabsList
            ref={tabsListRef}
            className="flex w-full overflow-x-auto no-scrollbar whitespace-nowrap gap-3 bg-muted/40 rounded-lg p-1 pl-3 snap-x snap-mandatory"
          >
            <TabsTrigger
              ref={(el) => (triggerRefs.current["overview"] = el)}
              value="overview"
              className="flex-none first:ml-1 text-sm sm:text-base px-4 py-2 rounded-md data-[state=active]:bg-background snap-start"
            >
              Resumen
            </TabsTrigger>
            <TabsTrigger
              ref={(el) => (triggerRefs.current["properties"] = el)}
              value="properties"
              className="flex-none text-sm sm:text-base px-4 py-2 rounded-md data-[state=active]:bg-background snap-start"
            >
              Propiedades
            </TabsTrigger>
            <TabsTrigger
              ref={(el) => (triggerRefs.current["contracts"] = el)}
              value="contracts"
              className="flex-none text-sm sm:text-base px-4 py-2 rounded-md data-[state=active]:bg-background snap-start"
            >
              Análisis de Contratos
            </TabsTrigger>
            <TabsTrigger
              ref={(el) => (triggerRefs.current["messages"] = el)}
              value="messages"
              className="flex-none last:mr-1 text-sm sm:text-base px-4 py-2 rounded-md data-[state=active]:bg-background snap-start"
            >
              Mensajes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Propiedades Activas
                      </p>
                      <p
                        className="text-xl sm:text-2xl font-bold text-foreground"
                        data-testid="text-active-properties"
                      >
                        {stats.activeProperties}
                      </p>
                    </div>
                    <div className="bg-primary/10 rounded-full p-2 sm:p-3">
                      <HomeIcon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Propuestas Recibidas
                      </p>
                      <p
                        className="text-xl sm:text-2xl font-bold text-foreground"
                        data-testid="text-total-proposals"
                      >
                        {stats.totalProposals}
                      </p>
                    </div>
                    <div className="bg-green-100 rounded-full p-2 sm:p-3">
                      <Mail className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Visualizaciones
                      </p>
                      <p
                        className="text-xl sm:text-2xl font-bold text-foreground"
                        data-testid="text-total-views"
                      >
                        {stats.totalViews}
                      </p>
                    </div>
                    <div className="bg-blue-100 rounded-full p-2 sm:p-3">
                      <Eye className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Ingresos Potenciales
                      </p>
                      <p
                        className="text-xl sm:text-2xl font-bold text-foreground"
                        data-testid="text-potential-income"
                      >
                        {stats.potentialIncome.toLocaleString()}€
                      </p>
                    </div>
                    <div className="bg-yellow-100 rounded-full p-2 sm:p-3">
                      <Euro className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Resumen de actividad */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {/* Propiedades recientes */}
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-base sm:text-lg font-semibold text-foreground">
                      Propiedades Recientes
                    </h3>
                    <Button variant="ghost" size="sm" asChild>
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          /* TODO: Switch to properties tab */
                        }}
                      >
                        Ver todas
                      </a>
                    </Button>
                  </div>

                  {propertiesLoading ? (
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="animate-pulse flex items-center space-x-3"
                        >
                          <div className="w-12 h-12 bg-muted rounded-lg" />
                          <div className="flex-1 space-y-1">
                            <div className="h-4 bg-muted rounded w-3/4" />
                            <div className="h-3 bg-muted rounded w-1/2" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : properties && properties.length > 0 ? (
                    <div className="space-y-3">
                      {properties.slice(0, 3).map((property) => (
                        <div
                          key={property.id}
                          className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/30 transition-colors"
                        >
                          <img
                            src={
                              property.images?.[0] ||
                              "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=48&h=48"
                            }
                            alt={property.title}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground truncate">
                              {property.title}
                            </p>
                            <p className="text-xs sm:text-sm text-muted-foreground">
                              {property.expectedRent}€/mes •{" "}
                              {property.views || 0} vistas
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <HomeIcon className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">
                        No tienes propiedades aún
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Propuestas recientes */}
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-base sm:text-lg font-semibold text-foreground">
                      Propuestas Recientes
                    </h3>
                    <Button variant="ghost" size="sm" asChild>
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          /* TODO: Switch to properties tab */
                        }}
                      >
                        Ver todas
                      </a>
                    </Button>
                  </div>

                  {proposalsLoading ? (
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="animate-pulse space-y-2">
                          <div className="h-4 bg-muted rounded w-3/4" />
                          <div className="h-3 bg-muted rounded w-1/2" />
                        </div>
                      ))}
                    </div>
                  ) : recentProposals.length > 0 ? (
                    <div className="space-y-3">
                      {recentProposals.slice(0, 3).map((proposal) => (
                        <div
                          key={proposal.id}
                          className="p-3 rounded-lg border border-border"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-medium text-foreground text-sm">
                              {proposal.property?.title || "Propiedad"}
                            </p>
                            <Badge
                              className={getProposalStatusColor(
                                proposal.status,
                              )}
                            >
                              {getProposalStatusLabel(proposal.status)}
                            </Badge>
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            €
                            {proposal.investmentAmount?.toLocaleString() ||
                              "No especificada"}{" "}
                            •{" "}
                            {proposal.investor?.firstName ||
                              proposal.investor?.email ||
                              "Inversor"}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">
                        No tienes propuestas aún
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="properties" className="space-y-8">
            {/* Gestión de propiedades */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
              {/* Mis propiedades */}
              <div className="lg:col-span-2">
                <Card>
                  <CardContent className="p-6 lg:p-8">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-foreground">
                        Mis Propiedades
                      </h3>
                      <Select defaultValue="all">
                        <SelectTrigger
                          className="w-40"
                          data-testid="select-property-filter"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todas</SelectItem>
                          <SelectItem value="active">Activas</SelectItem>
                          <SelectItem value="paused">Pausadas</SelectItem>
                          <SelectItem value="with-proposals">
                            Con propuestas
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {propertiesLoading ? (
                      <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                          <div
                            key={i}
                            className="animate-pulse border border-border rounded-lg p-6"
                          >
                            <div className="flex items-center space-x-4">
                              <div className="w-20 h-14 bg-muted rounded-lg" />
                              <div className="flex-1 space-y-2">
                                <div className="h-4 bg-muted rounded w-3/4" />
                                <div className="h-3 bg-muted rounded w-1/2" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : properties && properties.length > 0 ? (
                      <div className="space-y-4">
                        {properties.map((property) => (
                          <div
                            key={property.id}
                            className="border border-border rounded-lg p-6 hover:bg-muted/30 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center space-x-4">
                                <img
                                  src={
                                    property.images?.[0] ||
                                    "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=120&h=80"
                                  }
                                  alt={property.title}
                                  className="w-20 h-14 rounded-lg object-cover"
                                  data-testid={`img-property-${property.id}`}
                                />
                                <div>
                                  <h4
                                    className="font-semibold text-foreground mb-1"
                                    data-testid={`text-property-title-${property.id}`}
                                  >
                                    {property.title}
                                  </h4>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {property.address}, {property.city}
                                  </p>
                                  <div className="flex space-x-4 text-xs text-muted-foreground">
                                    <span>{property.surface}m²</span>
                                    <span>{property.bedrooms} hab.</span>
                                    <span>{property.bathrooms} baños</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <p
                                  className="text-lg font-bold text-foreground"
                                  data-testid={`text-property-rent-${property.id}`}
                                >
                                  {property.expectedRent}€/mes
                                </p>
                                <Badge
                                  className={getStateColor(
                                    property.currentState,
                                  )}
                                  data-testid={`badge-property-state-${property.id}`}
                                >
                                  {getStateLabel(property.currentState)}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex justify-between items-center">
                              <div className="flex space-x-4 text-sm text-muted-foreground">
                                <span className="flex items-center space-x-1">
                                  <Eye className="h-3 w-3" />
                                  <span>{property.views || 0}</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <Mail className="h-3 w-3" />
                                  <span>
                                    {proposals?.filter(
                                      (p) => p.propertyId === property.id,
                                    ).length || 0}
                                  </span>
                                </span>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                data-testid={`button-view-property-${property.id}`}
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <HomeIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h4 className="text-lg font-semibold text-foreground mb-2">
                          No tienes propiedades aún
                        </h4>
                        <p className="text-muted-foreground mb-6">
                          Publica tu primera propiedad para empezar a recibir
                          propuestas
                        </p>
                        <Button
                          asChild
                          className="flex items-center space-x-2"
                          data-testid="button-new-property"
                        >
                          <Link href="/publish">
                            <Plus className="h-5 w-5" />
                            <span>Publica tu primera propiedad</span>
                          </Link>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar propuestas */}
              <div>
                <Card>
                  <CardContent className="p-6 lg:p-8">
                    <h3 className="text-lg font-semibold text-foreground mb-6">
                      Propuestas Recientes
                    </h3>

                    {proposalsLoading ? (
                      <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                          <div
                            key={i}
                            className="animate-pulse border border-border rounded-lg p-4"
                          >
                            <div className="space-y-2">
                              <div className="h-4 bg-muted rounded w-3/4" />
                              <div className="h-3 bg-muted rounded w-1/2" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : recentProposals.length > 0 ? (
                      <div className="space-y-4">
                        {recentProposals.map((proposal) => (
                          <div
                            key={proposal.id}
                            className="border border-border rounded-lg p-4"
                          >
                            <div className="flex justify-between items-start mb-3">
                              <h4
                                className="font-semibold text-foreground text-sm"
                                data-testid={`text-proposal-property-${proposal.id}`}
                              >
                                {proposal.property?.title || "Propiedad"}
                              </h4>
                            <Badge
                                className={getProposalStatusColor(
                                  proposal.status,
                                )}
                                data-testid={`badge-proposal-status-${proposal.id}`}
                              >
                                {getProposalStatusLabel(proposal.status)}
                              </Badge>
                            </div>

                            <div className="space-y-2 mb-3">
                              <p className="text-sm text-muted-foreground">
                                <strong>Inversor:</strong>{" "}
                                {proposal.investor?.firstName &&
                                proposal.investor?.lastName
                                  ? `${proposal.investor.firstName} ${proposal.investor.lastName}`
                                  : proposal.investor?.email || "N/A"}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                <strong>Oferta:</strong> €
                                {proposal.investmentAmount?.toLocaleString() ||
                                  "No especificada"}
                              </p>
                              {proposal.message && (
                                <p
                                  className="text-sm text-foreground"
                                  data-testid={`text-proposal-message-${proposal.id}`}
                                >
                                  <strong>Mensaje:</strong>{" "}
                                  {proposal.message.substring(0, 100)}...
                                </p>
                              )}
                            </div>

                            {proposal.status === "pending" && (
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    updateProposalMutation.mutate({
                                      proposalId: proposal.id,
                                      status: "accepted",
                                    })
                                  }
                                  data-testid={`button-accept-proposal-${proposal.id}`}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Aceptar
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    updateProposalMutation.mutate({
                                      proposalId: proposal.id,
                                      status: "rejected",
                                    })
                                  }
                                  data-testid={`button-reject-proposal-${proposal.id}`}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Rechazar
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Mail className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">
                          No tienes propuestas aún
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="contracts" className="space-y-8">
            <ContractAnalysis />
          </TabsContent>

          <TabsContent value="messages" className="space-y-8">
            <OwnerConversations />
          </TabsContent>
        </Tabs>
      </div>

    </Layout>
  );
}

/* Opcional (CSS global):
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
*/
