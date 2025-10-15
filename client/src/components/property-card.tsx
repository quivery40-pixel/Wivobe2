import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Eye } from "lucide-react";
import type { PropertyWithOwner } from "@shared/schema";
import { useState, memo, useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface PropertyCardProps {
  property: PropertyWithOwner;
  onRemoveFavorite?: () => void;
  showRemoveFavorite?: boolean;
}

function PropertyCard({ property, onRemoveFavorite, showRemoveFavorite }: PropertyCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: favoriteStatus } = useQuery<{ isFavorite: boolean }>({
    queryKey: ['/api/favorites', property.id, 'check'],
    enabled: !!user && user.userType === 'investor',
    retry: false,
  });

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (favoriteStatus?.isFavorite) {
        await apiRequest('DELETE', `/api/favorites/${property.id}`);
      } else {
        await apiRequest('POST', '/api/favorites', { propertyId: property.id });
      }
    },
    onSuccess: () => {
      toast({
        title: favoriteStatus?.isFavorite ? "Eliminado de favoritos" : "Añadido a favoritos",
        description: favoriteStatus?.isFavorite 
          ? "La propiedad ha sido eliminada de tus favoritos."
          : "La propiedad ha sido añadida a tus favoritos.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/favorites', property.id, 'check'] });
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
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "No se pudo actualizar favoritos.",
        variant: "destructive",
      });
    },
  });

  const getStateColor = useCallback((state: string) => {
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
  }, []);

  const getStateLabel = useCallback((state: string) => {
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
  }, []);

  const canFavorite = useMemo(() => 
    user && user.userType === 'investor' && user.id !== property.ownerId,
    [user, property.ownerId]
  );

  const handleFavoriteClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    favoriteMutation.mutate();
  }, [favoriteMutation]);

  return (
    <Card className="property-card overflow-hidden shadow-lg border border-border hover:shadow-xl transition-all duration-200 hover:-translate-y-1">
      <div className="relative">
        <img 
          src={property.images?.[0] || "https://images.unsplash.com/photo-1562663474-6cbb3eaa4d14?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"} 
          alt={property.title}
          className="w-full h-48 object-cover"
          data-testid={`img-property-${property.id}`}
        />
        {canFavorite && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 bg-white/80 hover:bg-white"
            onClick={handleFavoriteClick}
            disabled={favoriteMutation.isPending}
            data-testid={`button-favorite-${property.id}`}
          >
            <Heart 
              className={`h-4 w-4 ${
                favoriteStatus?.isFavorite ? 'fill-current text-red-500' : 'text-gray-600'
              }`} 
            />
          </Button>
        )}
      </div>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-foreground line-clamp-1" data-testid={`text-property-title-${property.id}`}>
            {property.title}
          </h3>
          <Badge className={getStateColor(property.currentState)} data-testid={`badge-property-state-${property.id}`}>
            {getStateLabel(property.currentState)}
          </Badge>
        </div>
        <p className="text-muted-foreground text-sm mb-4" data-testid={`text-property-details-${property.id}`}>
          {property.surface}m² • {property.bedrooms} hab • {property.bathrooms} baño{property.bathrooms > 1 ? 's' : ''} • {property.city}
        </p>
        
        {property.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2" data-testid={`text-property-description-${property.id}`}>
            {property.description}
          </p>
        )}
        
        <div className="flex justify-between items-center">
          <div>
            <span className="text-2xl font-bold text-foreground" data-testid={`text-property-price-${property.id}`}>
              {property.expectedRent}€
            </span>
            <span className="text-muted-foreground text-sm">/mes esperado</span>
          </div>
          <div className="flex items-center space-x-2">
            {property.views && property.views > 0 && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <Eye className="h-3 w-3" />
                <span data-testid={`text-property-views-${property.id}`}>{property.views}</span>
              </div>
            )}
            <Link href={`/properties/${property.id}`}>
              <Button size="sm" data-testid={`button-view-details-${property.id}`}>
                Ver Detalles
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Export memoized component to prevent unnecessary re-renders
export default memo(PropertyCard, (prevProps, nextProps) => {
  // Custom comparison function for better performance
  return (
    prevProps.property.id === nextProps.property.id &&
    prevProps.property.title === nextProps.property.title &&
    prevProps.property.expectedRent === nextProps.property.expectedRent &&
    prevProps.property.currentState === nextProps.property.currentState &&
    prevProps.showRemoveFavorite === nextProps.showRemoveFavorite &&
    JSON.stringify(prevProps.property.images) === JSON.stringify(nextProps.property.images)
  );
});
