import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Search, Building2, Map, Home, ArrowLeft, X } from "lucide-react";
import { useLocation } from "wouter";

interface SearchFilters {
  location: string;
  priceRange: string;
  state: string;
}

// Tipos de ubicación
type LocationType = "municipality" | "province" | "neighborhood" | "district";

interface LocationItem {
  name: string;
  type: LocationType;
  subtitle: string;
  searchTerm?: string; // Término completo para búsqueda
}

// Base de datos de ubicaciones españolas con estructura jerárquica
const SPANISH_LOCATIONS: LocationItem[] = [
  // Capitales y principales ciudades (Municipios)
  { name: "Madrid", type: "municipality", subtitle: "Capital, Madrid" },
  { name: "Madrid", type: "province", subtitle: "Provincia" },
  { name: "Barcelona", type: "municipality", subtitle: "Capital, Barcelona" },
  { name: "Barcelona", type: "province", subtitle: "Provincia" },
  { name: "Valencia", type: "municipality", subtitle: "Capital, Valencia" },
  { name: "Valencia", type: "province", subtitle: "Provincia" },
  { name: "Sevilla", type: "municipality", subtitle: "Capital, Sevilla" },
  { name: "Málaga", type: "municipality", subtitle: "Municipio" },
  { name: "Zaragoza", type: "municipality", subtitle: "Capital, Zaragoza" },
  { name: "Murcia", type: "municipality", subtitle: "Capital, Murcia" },
  { name: "Palma de Mallorca", type: "municipality", subtitle: "Capital, Baleares" },
  { name: "Las Palmas de Gran Canaria", type: "municipality", subtitle: "Capital, Las Palmas" },
  { name: "Bilbao", type: "municipality", subtitle: "Municipio, Vizcaya" },
  { name: "Alicante", type: "municipality", subtitle: "Capital, Alicante" },
  { name: "Córdoba", type: "municipality", subtitle: "Capital, Córdoba" },
  { name: "Valladolid", type: "municipality", subtitle: "Capital, Valladolid" },
  { name: "Vigo", type: "municipality", subtitle: "Municipio, Pontevedra" },
  { name: "Gijón", type: "municipality", subtitle: "Municipio, Asturias" },
  { name: "Hospitalet de Llobregat", type: "municipality", subtitle: "Municipio, Barcelona" },
  { name: "A Coruña", type: "municipality", subtitle: "Capital, A Coruña" },
  { name: "Granada", type: "municipality", subtitle: "Capital, Granada" },
  { name: "Vitoria-Gasteiz", type: "municipality", subtitle: "Capital, Álava" },
  { name: "Elche", type: "municipality", subtitle: "Municipio, Alicante" },
  { name: "Oviedo", type: "municipality", subtitle: "Capital, Asturias" },
  { name: "Santa Cruz de Tenerife", type: "municipality", subtitle: "Capital, Tenerife" },
  { name: "Badalona", type: "municipality", subtitle: "Municipio, Barcelona" },
  { name: "Cartagena", type: "municipality", subtitle: "Municipio, Murcia" },
  { name: "Terrassa", type: "municipality", subtitle: "Municipio, Barcelona" },
  { name: "Jerez de la Frontera", type: "municipality", subtitle: "Municipio, Cádiz" },
  { name: "Sabadell", type: "municipality", subtitle: "Municipio, Barcelona" },
  { name: "Móstoles", type: "municipality", subtitle: "Municipio, Madrid" },
  { name: "Alcalá de Henares", type: "municipality", subtitle: "Municipio, Madrid" },
  { name: "Pamplona", type: "municipality", subtitle: "Capital, Navarra" },
  { name: "Fuenlabrada", type: "municipality", subtitle: "Municipio, Madrid" },
  { name: "Almería", type: "municipality", subtitle: "Capital, Almería" },
  { name: "Leganés", type: "municipality", subtitle: "Municipio, Madrid" },
  { name: "Santander", type: "municipality", subtitle: "Capital, Cantabria" },
  { name: "Castellón de la Plana", type: "municipality", subtitle: "Capital, Castellón" },
  { name: "Burgos", type: "municipality", subtitle: "Capital, Burgos" },
  { name: "Albacete", type: "municipality", subtitle: "Capital, Albacete" },
  { name: "Alcorcón", type: "municipality", subtitle: "Municipio, Madrid" },
  { name: "Getafe", type: "municipality", subtitle: "Municipio, Madrid" },
  { name: "Salamanca", type: "municipality", subtitle: "Capital, Salamanca" },
  { name: "Logroño", type: "municipality", subtitle: "Capital, La Rioja" },
  { name: "San Sebastián", type: "municipality", subtitle: "Capital, Guipúzcoa" },
  { name: "Marbella", type: "municipality", subtitle: "Municipio, Málaga" },
  { name: "Torrejón de Ardoz", type: "municipality", subtitle: "Municipio, Madrid" },
  { name: "Alcobendas", type: "municipality", subtitle: "Municipio, Madrid" },
  
  // Barrios de Madrid
  { name: "Las Rozas de Madrid", type: "municipality", subtitle: "Municipio, Madrid", searchTerm: "Las Rozas de Madrid, Madrid" },
  { name: "Ibiza de Madrid", type: "neighborhood", subtitle: "Barrio, Madrid Capital", searchTerm: "Ibiza de Madrid, Madrid" },
  { name: "El Molar (Madrid)", type: "municipality", subtitle: "Municipio, Madrid", searchTerm: "El Molar Madrid" },
  { name: "Arroyomolinos (Madrid)", type: "municipality", subtitle: "Municipio, Madrid", searchTerm: "Arroyomolinos Madrid" },
  { name: "Humanes de Madrid", type: "municipality", subtitle: "Municipio, Madrid", searchTerm: "Humanes de Madrid" },
  { name: "Colonia Madrid, Benidorm", type: "district", subtitle: "Distrito, Alicante", searchTerm: "Colonia Madrid Benidorm" },
  { name: "Avenida de Madrid, Palencia", type: "district", subtitle: "Distrito, Palencia Capital", searchTerm: "Avenida de Madrid Palencia" },
  { name: "Avda. Madrid, Logroño", type: "district", subtitle: "Distrito, La Rioja", searchTerm: "Avenida Madrid Logroño" },
  { name: "Chamberí", type: "neighborhood", subtitle: "Barrio, Madrid Capital" },
  { name: "Salamanca", type: "neighborhood", subtitle: "Barrio, Madrid Capital" },
  { name: "Retiro", type: "neighborhood", subtitle: "Barrio, Madrid Capital" },
  { name: "Chamartín", type: "neighborhood", subtitle: "Barrio, Madrid Capital" },
  { name: "Malasaña", type: "neighborhood", subtitle: "Barrio, Madrid Capital" },
  { name: "Chueca", type: "neighborhood", subtitle: "Barrio, Madrid Capital" },
  { name: "La Latina", type: "neighborhood", subtitle: "Barrio, Madrid Capital" },
  { name: "Lavapiés", type: "neighborhood", subtitle: "Barrio, Madrid Capital" },
  
  // Barrios de Barcelona
  { name: "Eixample", type: "neighborhood", subtitle: "Barrio, Barcelona" },
  { name: "Gràcia", type: "neighborhood", subtitle: "Barrio, Barcelona" },
  { name: "Sarrià-Sant Gervasi", type: "neighborhood", subtitle: "Barrio, Barcelona" },
  { name: "Born", type: "neighborhood", subtitle: "Barrio, Barcelona" },
  { name: "Gótico", type: "neighborhood", subtitle: "Barrio, Barcelona" },
  { name: "Poblenou", type: "neighborhood", subtitle: "Barrio, Barcelona" },
  
  // Algunas provincias
  { name: "Sevilla", type: "province", subtitle: "Provincia" },
  { name: "Málaga", type: "province", subtitle: "Provincia" },
  { name: "Cádiz", type: "province", subtitle: "Provincia" },
  { name: "Granada", type: "province", subtitle: "Provincia" },
  { name: "Huelva", type: "province", subtitle: "Provincia" },
];

function getLocationIcon(type: LocationType) {
  switch (type) {
    case "municipality":
      return MapPin;
    case "province":
      return Map;
    case "neighborhood":
      return Home;
    case "district":
      return Building2;
    default:
      return MapPin;
  }
}

function getLocationTypeLabel(type: LocationType): string {
  switch (type) {
    case "municipality":
      return "Municipio";
    case "province":
      return "Provincia";
    case "neighborhood":
      return "Barrio";
    case "district":
      return "Distrito";
    default:
      return "";
  }
}

export default function SearchBar() {
  const [, setLocation] = useLocation();
  const [filters, setFilters] = useState<SearchFilters>({
    location: '',
    priceRange: '',
    state: '',
  });
  
  const [suggestions, setSuggestions] = useState<LocationItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Build query parameters
    const params = new URLSearchParams();
    if (filters.location) {
      params.append('city', filters.location);
    }
    if (filters.priceRange && filters.priceRange !== 'all') {
      if (filters.priceRange === '3000-') {
        params.append('minPrice', '3000');
      } else {
        const [min, max] = filters.priceRange.split('-');
        if (min) params.append('minPrice', min);
        if (max) params.append('maxPrice', max);
      }
    }
    if (filters.state && filters.state !== 'all') {
      params.append('currentState', filters.state);
    }

    // Navigate to properties page with filters
    const queryString = params.toString();
    setLocation(`/properties${queryString ? `?${queryString}` : ''}`);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleLocationChange = (value: string) => {
    setFilters(prev => ({ ...prev, location: value }));
    
    if (value.length > 0) {
      // Filtrar ubicaciones que coincidan con la búsqueda
      const searchLower = value.toLowerCase();
      const filteredSuggestions = SPANISH_LOCATIONS.filter(location => {
        const mainName = location.name.toLowerCase();
        const subtitle = location.subtitle.toLowerCase();
        const searchTerm = location.searchTerm?.toLowerCase() || '';
        
        return mainName.includes(searchLower) || 
               subtitle.includes(searchLower) ||
               searchTerm.includes(searchLower);
      }).slice(0, 10); // Mostrar máximo 10 sugerencias
      
      setSuggestions(filteredSuggestions);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (location: LocationItem) => {
    setFilters(prev => ({ ...prev, location: location.name }));
    setShowSuggestions(false);
    inputRef.current?.blur();
  };

  const handleClearLocation = () => {
    setFilters(prev => ({ ...prev, location: '' }));
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  // Cerrar sugerencias cuando se hace clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <Card className="bg-white rounded-2xl shadow-2xl max-w-4xl mx-auto">
      <CardContent className="p-6">
        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <Label htmlFor="location" className="block text-sm font-medium text-foreground mb-2">
                Ubicación
              </Label>
              <div className="relative">
                {!filters.location && (
                  <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground pointer-events-none z-10" />
                )}
                <Input
                  ref={inputRef}
                  id="location"
                  type="text"
                  placeholder="madrid"
                  className={`${!filters.location ? 'pl-10' : 'pl-3'} pr-10`}
                  value={filters.location}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  onFocus={() => {
                    if (suggestions.length > 0 || filters.location) {
                      handleLocationChange(filters.location);
                    }
                  }}
                  data-testid="input-search-location"
                />
                {filters.location && (
                  <button
                    type="button"
                    onClick={handleClearLocation}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                    data-testid="button-clear-location"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
                
                {/* Dropdown de sugerencias estilo Fotocasa */}
                {showSuggestions && suggestions.length > 0 && (
                  <div
                    ref={suggestionsRef}
                    className="absolute top-full left-0 right-0 z-50 bg-white border border-border rounded-lg shadow-2xl mt-2 max-h-[400px] overflow-y-auto"
                    style={{ minWidth: '300px' }}
                  >
                    {suggestions.map((location, index) => {
                      const Icon = getLocationIcon(location.type);
                      return (
                        <div
                          key={index}
                          className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-start space-x-3 border-b border-gray-100 last:border-b-0 transition-colors"
                          onClick={() => handleSuggestionClick(location)}
                          data-testid={`suggestion-${location.type}-${index}`}
                        >
                          <Icon className="h-5 w-5 text-gray-500 mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline space-x-2">
                              <span className="font-semibold text-gray-900 text-sm">
                                {location.name.split(', ')[0]}
                              </span>
                              {location.name.includes(', ') && (
                                <span className="font-semibold text-gray-900 text-sm">
                                  {location.name.split(', ')[1]}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {location.subtitle}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <Label htmlFor="price" className="block text-sm font-medium text-foreground mb-2">
                Precio (€/mes)
              </Label>
              <Select value={filters.priceRange} onValueChange={(value) => handleFilterChange('priceRange', value)}>
                <SelectTrigger data-testid="select-search-price">
                  <SelectValue placeholder="Cualquier precio" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Cualquier precio</SelectItem>
                  <SelectItem value="500-1000">500 - 1.000</SelectItem>
                  <SelectItem value="1000-2000">1.000 - 2.000</SelectItem>
                  <SelectItem value="2000-3000">2.000 - 3.000</SelectItem>
                  <SelectItem value="3000-">3.000+</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="state" className="block text-sm font-medium text-foreground mb-2">
                Estado
              </Label>
              <Select value={filters.state} onValueChange={(value) => handleFilterChange('state', value)}>
                <SelectTrigger data-testid="select-search-state">
                  <SelectValue placeholder="Todos los estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="para-reformar">Para reformar</SelectItem>
                  <SelectItem value="buen-estado">Buen estado</SelectItem>
                  <SelectItem value="reformado">Reformado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button 
              type="submit" 
              className="flex items-center justify-center space-x-2"
              data-testid="button-search"
            >
              <Search className="h-5 w-5" />
              <span>Buscar</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
