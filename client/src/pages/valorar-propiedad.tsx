import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Calculator, Home, TrendingUp, CheckCircle } from "lucide-react";

export default function ValorarPropiedad() {
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    surface: '',
    bedrooms: '',
    bathrooms: '',
    propertyType: '',
    condition: ''
  });

  const [valuation, setValuation] = useState<number | null>(null);

  const handleCalculate = () => {
    // Simulación de cálculo de valoración
    const basePrice = 2500; // Precio base por m² en Madrid
    const surface = parseInt(formData.surface);
    const roomMultiplier = parseInt(formData.bedrooms) * 0.1;
    const conditionMultiplier = formData.condition === 'excelente' ? 1.2 : formData.condition === 'bueno' ? 1.0 : 0.8;
    
    const estimatedValue = Math.round(surface * basePrice * (1 + roomMultiplier) * conditionMultiplier);
    setValuation(estimatedValue);
  };

  return (
    <Layout>
      
      <div className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Valoración Gratuita de tu Propiedad
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Obtén una estimación del valor de mercado de tu propiedad en menos de 2 minutos
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Formulario */}
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="space-y-6">
                  <div className="flex items-center mb-6">
                    <Calculator className="h-6 w-6 mr-3 text-primary" />
                    <h2 className="text-2xl font-bold">Datos de tu Propiedad</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="address">Dirección</Label>
                      <Input
                        id="address"
                        placeholder="Calle, número..."
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="city">Ciudad</Label>
                      <Input
                        id="city"
                        placeholder="Madrid, Barcelona..."
                        value={formData.city}
                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="surface">Superficie (m²)</Label>
                      <Input
                        id="surface"
                        type="number"
                        placeholder="80"
                        value={formData.surface}
                        onChange={(e) => setFormData({...formData, surface: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="bedrooms">Habitaciones</Label>
                      <Select value={formData.bedrooms} onValueChange={(value) => setFormData({...formData, bedrooms: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1</SelectItem>
                          <SelectItem value="2">2</SelectItem>
                          <SelectItem value="3">3</SelectItem>
                          <SelectItem value="4">4</SelectItem>
                          <SelectItem value="5">5+</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="bathrooms">Baños</Label>
                      <Select value={formData.bathrooms} onValueChange={(value) => setFormData({...formData, bathrooms: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1</SelectItem>
                          <SelectItem value="2">2</SelectItem>
                          <SelectItem value="3">3</SelectItem>
                          <SelectItem value="4">4+</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="propertyType">Tipo de Propiedad</Label>
                    <Select value={formData.propertyType} onValueChange={(value) => setFormData({...formData, propertyType: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="piso">Piso</SelectItem>
                        <SelectItem value="casa">Casa</SelectItem>
                        <SelectItem value="atico">Ático</SelectItem>
                        <SelectItem value="duplex">Dúplex</SelectItem>
                        <SelectItem value="estudio">Estudio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="condition">Estado de la Propiedad</Label>
                    <Select value={formData.condition} onValueChange={(value) => setFormData({...formData, condition: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excelente">Excelente - Lista para habitar</SelectItem>
                        <SelectItem value="bueno">Bueno - Pequeñas reformas</SelectItem>
                        <SelectItem value="regular">Regular - Reforma integral necesaria</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    onClick={handleCalculate} 
                    className="w-full" 
                    size="lg"
                    disabled={!formData.surface || !formData.city || !formData.condition}
                  >
                    <Calculator className="mr-2 h-5 w-5" />
                    Valorar Propiedad
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Resultados */}
            <div className="space-y-6">
              {valuation ? (
                <Card className="p-6 border-primary/20 bg-primary/5">
                  <CardContent className="pt-0">
                    <div className="text-center">
                      <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold mb-2">Valoración Estimada</h3>
                      <div className="text-4xl font-bold text-primary mb-4">
                        {valuation.toLocaleString()}€
                      </div>
                      <p className="text-muted-foreground mb-6">
                        Basado en propiedades similares en {formData.city}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-white p-3 rounded-lg">
                          <div className="font-semibold">Precio/m²</div>
                          <div className="text-primary font-bold">
                            {Math.round(valuation / parseInt(formData.surface)).toLocaleString()}€
                          </div>
                        </div>
                        <div className="bg-white p-3 rounded-lg">
                          <div className="font-semibold">Alquiler estimado</div>
                          <div className="text-primary font-bold">
                            {Math.round(valuation * 0.005).toLocaleString()}€/mes
                          </div>
                        </div>
                      </div>
                      
                      <Button className="w-full mt-6" size="lg">
                        Solicitar Valoración Profesional
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="p-6">
                  <CardContent className="pt-0">
                    <div className="text-center">
                      <Home className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-bold mb-2">¿Por qué valorar tu propiedad?</h3>
                      <div className="space-y-4 text-left">
                        <div className="flex items-start space-x-3">
                          <TrendingUp className="h-5 w-5 text-primary mt-1" />
                          <div>
                            <h4 className="font-semibold">Conoce tu patrimonio</h4>
                            <p className="text-sm text-muted-foreground">
                              Mantente al día del valor real de tu propiedad
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-3">
                          <Calculator className="h-5 w-5 text-primary mt-1" />
                          <div>
                            <h4 className="font-semibold">Calcula rentabilidad</h4>
                            <p className="text-sm text-muted-foreground">
                              Estima el potencial de alquiler de tu propiedad
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-3">
                          <CheckCircle className="h-5 w-5 text-primary mt-1" />
                          <div>
                            <h4 className="font-semibold">Venta informada</h4>
                            <p className="text-sm text-muted-foreground">
                              Fija el precio correcto si decides vender
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}