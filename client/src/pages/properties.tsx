import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import PropertyCard from "@/components/property-card";
import Layout from "@/components/Layout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { PropertyWithOwner } from "@shared/schema";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PropertyFilters {
  city?: string;
  minPrice?: string;
  maxPrice?: string;
  minSurface?: string;
  maxSurface?: string;
  bedrooms?: string;
  bathrooms?: string;
  currentState?: string;
  search?: string;
}

export default function Properties() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [filters, setFilters] = useState<PropertyFilters>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt");
  const itemsPerPage = 12;

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const initialFilters: PropertyFilters = {};
    
    if (urlParams.get('city')) initialFilters.city = urlParams.get('city')!;
    if (urlParams.get('minPrice')) initialFilters.minPrice = urlParams.get('minPrice')!;
    if (urlParams.get('maxPrice')) initialFilters.maxPrice = urlParams.get('maxPrice')!;
    if (urlParams.get('currentState')) initialFilters.currentState = urlParams.get('currentState')!;
    
    if (Object.keys(initialFilters).length > 0) {
      setFilters(initialFilters);
    }
  }, []);

  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) queryParams.append(key, value);
  });
  queryParams.append("limit", itemsPerPage.toString());
  queryParams.append("offset", ((currentPage - 1) * itemsPerPage).toString());

  const { data: properties, isLoading: propertiesLoading } = useQuery<
    PropertyWithOwner[]
  >({
    queryKey: [`/api/properties?${queryParams.toString()}`],
    retry: false,
  });

  const handleFilterChange = (key: keyof PropertyFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const getPriceRangeValue = () => {
    const { minPrice, maxPrice } = filters;
    if (!minPrice && !maxPrice) return "all";
    if (minPrice === "500" && maxPrice === "1000") return "500-1000";
    if (minPrice === "1000" && maxPrice === "2000") return "1000-2000";
    if (minPrice === "2000" && maxPrice === "3000") return "2000-3000";
    if (minPrice === "3000" && !maxPrice) return "3000-";
    return "all";
  };

  const clearFilters = () => {
    setFilters({});
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1
            className="text-3xl font-bold text-foreground mb-4"
            data-testid="text-page-title"
          >
            Todas las Propiedades
          </h1>
          <p className="text-muted-foreground">
            Explora oportunidades de inversión en reforma y subarriendo
          </p>
        </div>

        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <Label htmlFor="search">Búsqueda</Label>
                <Input
                  id="search"
                  placeholder="Buscar propiedades..."
                  value={filters.search || ""}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  data-testid="input-search"
                />
              </div>
              <div>
                <Label htmlFor="city">Ciudad</Label>
                <Input
                  id="city"
                  placeholder="Ciudad..."
                  value={filters.city || ""}
                  onChange={(e) => handleFilterChange("city", e.target.value)}
                  data-testid="input-city"
                />
              </div>
              <div>
                <Label>Precio (€/mes)</Label>
                <Select
                  value={getPriceRangeValue()}
                  onValueChange={(value) => {
                    if (value === "all") {
                      handleFilterChange("minPrice", "");
                      handleFilterChange("maxPrice", "");
                    } else if (value === "3000-") {
                      handleFilterChange("minPrice", "3000");
                      handleFilterChange("maxPrice", "");
                    } else {
                      const [min, max] = value.split("-");
                      handleFilterChange("minPrice", min || "");
                      handleFilterChange("maxPrice", max || "");
                    }
                  }}
                >
                  <SelectTrigger data-testid="select-price">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="500-1000">500 - 1.000</SelectItem>
                    <SelectItem value="1000-2000">1.000 - 2.000</SelectItem>
                    <SelectItem value="2000-3000">2.000 - 3.000</SelectItem>
                    <SelectItem value="3000-">3.000+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Estado</Label>
                <Select
                  value={filters.currentState || ""}
                  onValueChange={(value) =>
                    handleFilterChange("currentState", value)
                  }
                >
                  <SelectTrigger data-testid="select-state">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="para-reformar">Para reformar</SelectItem>
                    <SelectItem value="buen-estado">Buen estado</SelectItem>
                    <SelectItem value="reformado">Reformado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-2">
                <Button
                  type="button"
                  className="flex-1"
                  data-testid="button-apply-filters"
                >
                  Filtrar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  data-testid="button-clear-filters"
                >
                  Limpiar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between items-center mb-6">
          <p className="text-muted-foreground" data-testid="text-results-count">
            {properties
              ? `Mostrando ${properties.length} propiedades`
              : "Cargando..."}
          </p>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48" data-testid="select-sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Fecha de publicación</SelectItem>
              <SelectItem value="expectedRent-asc">
                Precio: menor a mayor
              </SelectItem>
              <SelectItem value="expectedRent-desc">
                Precio: mayor a menor
              </SelectItem>
              <SelectItem value="surface-desc">
                Superficie: mayor a menor
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {propertiesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted rounded-2xl h-48 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="h-6 bg-muted rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : properties && properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground" data-testid="text-no-results">
              No se encontraron propiedades con los filtros aplicados.
            </p>
          </div>
        )}

        {properties && properties.length === itemsPerPage && (
          <div className="flex justify-center mt-12">
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span
                className="px-4 py-2 text-sm"
                data-testid="text-current-page"
              >
                Página {currentPage}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={!properties || properties.length < itemsPerPage}
                data-testid="button-next-page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
