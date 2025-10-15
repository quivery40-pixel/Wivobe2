import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator, Euro, TrendingUp, Home, BarChart3, PieChart } from "lucide-react";

export default function Calculadoras() {
  const [property, setProperty] = useState({
    price: 250000,
    rent: 1200,
    expenses: 300,
    renovation: 15000,
    downPayment: 50000,
    interestRate: 3.5,
    years: 25
  });

  const calculateROI = () => {
    const totalInvestment = property.downPayment + property.renovation;
    const monthlyMortgage = (property.price - property.downPayment) * (property.interestRate / 100 / 12) * 
      Math.pow(1 + property.interestRate / 100 / 12, property.years * 12) / 
      (Math.pow(1 + property.interestRate / 100 / 12, property.years * 12) - 1);
    const monthlyProfit = property.rent - property.expenses - monthlyMortgage;
    const annualProfit = monthlyProfit * 12;
    const roi = (annualProfit / totalInvestment) * 100;
    
    return {
      monthlyProfit: Math.max(0, monthlyProfit),
      annualProfit: Math.max(0, annualProfit),
      roi: Math.max(0, roi),
      monthlyMortgage,
      totalInvestment
    };
  };

  const results = calculateROI();

  return (
    <Layout>
      
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Herramientas de Cálculo Inmobiliario
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Analiza la rentabilidad de tus inversiones inmobiliarias con nuestras calculadoras profesionales
            </p>
          </div>

          <Tabs defaultValue="roi" className="space-y-8">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="roi">ROI & Rentabilidad</TabsTrigger>
              <TabsTrigger value="cashflow">Cash Flow</TabsTrigger>
              <TabsTrigger value="comparison">Comparador</TabsTrigger>
            </TabsList>

            <TabsContent value="roi">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Input Form */}
                <Card className="p-6">
                  <CardContent className="pt-0">
                    <div className="flex items-center mb-6">
                      <TrendingUp className="h-6 w-6 text-primary mr-2" />
                      <h3 className="text-xl font-semibold">Calculadora de ROI</h3>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Precio de compra (€)</label>
                        <Input 
                          type="number" 
                          value={property.price}
                          onChange={(e) => setProperty({...property, price: Number(e.target.value)})}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Alquiler mensual esperado (€)</label>
                        <Input 
                          type="number" 
                          value={property.rent}
                          onChange={(e) => setProperty({...property, rent: Number(e.target.value)})}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Gastos mensuales (€)</label>
                        <Input 
                          type="number" 
                          value={property.expenses}
                          onChange={(e) => setProperty({...property, expenses: Number(e.target.value)})}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Coste de reforma (€)</label>
                        <Input 
                          type="number" 
                          value={property.renovation}
                          onChange={(e) => setProperty({...property, renovation: Number(e.target.value)})}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Entrada inicial (€)</label>
                        <Input 
                          type="number" 
                          value={property.downPayment}
                          onChange={(e) => setProperty({...property, downPayment: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Results */}
                <div className="space-y-6">
                  <Card className="p-6 bg-primary/5">
                    <CardContent className="pt-0">
                      <div className="text-center">
                        <div className="text-4xl font-bold text-primary mb-2">
                          {results.roi.toFixed(1)}%
                        </div>
                        <div className="text-muted-foreground">ROI Anual</div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="p-6">
                    <CardContent className="pt-0">
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span>Inversión total:</span>
                          <span className="font-semibold">€{results.totalInvestment.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Beneficio mensual:</span>
                          <span className="font-semibold text-green-600">€{results.monthlyProfit.toFixed(0)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Beneficio anual:</span>
                          <span className="font-semibold text-green-600">€{results.annualProfit.toFixed(0)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Cuota hipoteca:</span>
                          <span className="font-semibold">€{results.monthlyMortgage.toFixed(0)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <Card className={`p-4 ${results.roi >= 15 ? 'bg-green-50' : results.roi >= 10 ? 'bg-yellow-50' : 'bg-red-50'}`}>
                      <CardContent className="pt-0">
                        <div className="text-center">
                          <div className="text-lg font-bold">
                            {results.roi >= 15 ? 'Excelente' : results.roi >= 10 ? 'Bueno' : 'Mejorable'}
                          </div>
                          <div className="text-sm text-muted-foreground">Evaluación</div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="p-4">
                      <CardContent className="pt-0">
                        <div className="text-center">
                          <div className="text-lg font-bold">
                            {Math.round(results.totalInvestment / results.annualProfit)} años
                          </div>
                          <div className="text-sm text-muted-foreground">Recuperación</div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </TabsContent>


            <TabsContent value="cashflow">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="p-6">
                  <CardContent className="pt-0">
                    <div className="flex items-center mb-6">
                      <BarChart3 className="h-6 w-6 text-primary mr-2" />
                      <h3 className="text-xl font-semibold">Análisis de Cash Flow</h3>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="p-4 bg-green-50 rounded-lg">
                        <div className="text-sm text-green-700 mb-1">Ingresos</div>
                        <div className="text-2xl font-bold text-green-800">€{property.rent}/mes</div>
                      </div>
                      
                      <div className="p-4 bg-red-50 rounded-lg">
                        <div className="text-sm text-red-700 mb-1">Gastos</div>
                        <div className="text-2xl font-bold text-red-800">
                          €{(property.expenses + results.monthlyMortgage).toFixed(0)}/mes
                        </div>
                      </div>
                      
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <div className="text-sm text-blue-700 mb-1">Cash Flow Neto</div>
                        <div className="text-2xl font-bold text-blue-800">
                          €{results.monthlyProfit.toFixed(0)}/mes
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="p-6">
                  <CardContent className="pt-0">
                    <div className="flex items-center mb-6">
                      <PieChart className="h-6 w-6 text-primary mr-2" />
                      <h3 className="text-xl font-semibold">Distribución de Gastos</h3>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span>Hipoteca</span>
                        <span className="font-medium">€{results.monthlyMortgage.toFixed(0)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Mantenimiento</span>
                        <span className="font-medium">€{property.expenses}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Seguros</span>
                        <span className="font-medium">€50</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Comunidad</span>
                        <span className="font-medium">€80</span>
                      </div>
                      <hr />
                      <div className="flex justify-between items-center font-semibold">
                        <span>Total Gastos</span>
                        <span>€{(results.monthlyMortgage + property.expenses + 130).toFixed(0)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="comparison">
              <Card className="p-6">
                <CardContent className="pt-0">
                  <div className="text-center mb-8">
                    <Calculator className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-4">Comparador de Inversiones</h3>
                    <p className="text-muted-foreground">
                      Compara diferentes propiedades y escenarios de inversión lado a lado
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-4 border-2 border-primary">
                      <CardContent className="pt-0">
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground mb-2">Propiedad A</div>
                          <div className="text-2xl font-bold text-primary mb-2">18.5%</div>
                          <div className="text-sm text-muted-foreground">ROI Anual</div>
                        </div>
                        <div className="mt-4 space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Precio:</span>
                            <span>€250,000</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Alquiler:</span>
                            <span>€1,200/mes</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Reforma:</span>
                            <span>€15,000</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="p-4">
                      <CardContent className="pt-0">
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground mb-2">Propiedad B</div>
                          <div className="text-2xl font-bold mb-2">15.2%</div>
                          <div className="text-sm text-muted-foreground">ROI Anual</div>
                        </div>
                        <div className="mt-4 space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Precio:</span>
                            <span>€320,000</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Alquiler:</span>
                            <span>€1,500/mes</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Reforma:</span>
                            <span>€25,000</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="p-4">
                      <CardContent className="pt-0">
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground mb-2">Propiedad C</div>
                          <div className="text-2xl font-bold mb-2">12.8%</div>
                          <div className="text-sm text-muted-foreground">ROI Anual</div>
                        </div>
                        <div className="mt-4 space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Precio:</span>
                            <span>€180,000</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Alquiler:</span>
                            <span>€950/mes</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Reforma:</span>
                            <span>€8,000</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}