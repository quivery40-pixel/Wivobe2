import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, FileText, Shield, Users, Clock, AlertCircle, Building2, Euro } from "lucide-react";

export default function GuiaPropietarios() {
  const pasos = [
    {
      numero: 1,
      titulo: "Preparación de la Propiedad",
      descripcion: "Documenta y optimiza tu propiedad para atraer inversores de calidad",
      items: [
        "Reúne toda la documentación legal (escrituras, IBI, cédula habitabilidad)",
        "Realiza una valoración profesional de la propiedad",
        "Toma fotografías profesionales de alta calidad",
        "Identifica mejoras de bajo coste que aumenten el valor"
      ],
      tiempo: "2-3 días",
      icono: <Building2 className="h-8 w-8" />
    },
    {
      numero: 2,
      titulo: "Publicación del Anuncio",
      descripcion: "Crea un anuncio atractivo que destaque el potencial de inversión",
      items: [
        "Redacta una descripción detallada y honesta",
        "Incluye planos y medidas exactas",
        "Destaca el potencial de rentabilidad",
        "Menciona cualquier reforma reciente o necesaria"
      ],
      tiempo: "1 día",
      icono: <FileText className="h-8 w-8" />
    },
    {
      numero: 3,
      titulo: "Selección de Inversores",
      descripcion: "Evalúa y selecciona los mejores candidatos para tu propiedad",
      items: [
        "Revisa el perfil y experiencia de cada inversor",
        "Solicita referencias de proyectos anteriores",
        "Verifica su capacidad financiera",
        "Agenda visitas presenciales"
      ],
      tiempo: "1-2 semanas",
      icono: <Users className="h-8 w-8" />
    },
    {
      numero: 4,
      titulo: "Negociación y Contrato",
      descripcion: "Negocia las mejores condiciones y formaliza el acuerdo",
      items: [
        "Compara las diferentes propuestas recibidas",
        "Negocia términos de alquiler, fianza y duración",
        "Revisa el plan de reformas propuesto",
        "Firma el contrato con asesoramiento legal"
      ],
      tiempo: "1 semana",
      icono: <FileText className="h-8 w-8" />
    }
  ];

  const beneficios = [
    {
      titulo: "Ingresos Garantizados",
      descripcion: "Asegura un flujo de ingresos constante sin preocuparte por la gestión",
      icono: <Euro className="h-12 w-12 text-green-600" />
    },
    {
      titulo: "Revalorización",
      descripcion: "Tu propiedad aumenta de valor con las reformas del inversor",
      icono: <Building2 className="h-12 w-12 text-blue-600" />
    },
    {
      titulo: "Sin Gestión",
      descripcion: "El inversor se encarga de todo: reformas, inquilinos, mantenimiento",
      icono: <Shield className="h-12 w-12 text-purple-600" />
    }
  ];

  return (
    <Layout>
      
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Guía Completa para Propietarios
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Todo lo que necesitas saber para alquilar tu propiedad a inversores especialistas en reforma y subarriendo
            </p>
            <Badge className="bg-primary/10 text-primary px-4 py-2">
              ⭐ Proceso paso a paso
            </Badge>
          </div>

          {/* Beneficios */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {beneficios.map((beneficio, index) => (
              <Card key={index} className="p-6 text-center hover:shadow-lg transition-shadow">
                <CardContent className="pt-0">
                  <div className="flex justify-center mb-4">
                    {beneficio.icono}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{beneficio.titulo}</h3>
                  <p className="text-muted-foreground">{beneficio.descripcion}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Proceso paso a paso */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Proceso Paso a Paso</h2>
            <div className="space-y-8">
              {pasos.map((paso, index) => (
                <Card key={index} className="p-8">
                  <CardContent className="pt-0">
                    <div className="flex items-start space-x-6">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                          {paso.icono}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center mb-4">
                          <Badge className="mr-4">Paso {paso.numero}</Badge>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Clock className="h-4 w-4 mr-1" />
                            {paso.tiempo}
                          </div>
                        </div>
                        <h3 className="text-2xl font-bold mb-3">{paso.titulo}</h3>
                        <p className="text-muted-foreground mb-6">{paso.descripcion}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {paso.items.map((item, itemIndex) => (
                            <div key={itemIndex} className="flex items-start space-x-3">
                              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Preguntas Frecuentes</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="p-6">
                <CardContent className="pt-0">
                  <h3 className="font-bold mb-3">¿Qué renta puedo obtener?</h3>
                  <p className="text-muted-foreground text-sm">
                    La renta depende de la ubicación y estado de la propiedad. Generalmente oscila entre el 4-6% del valor de la propiedad anualmente.
                  </p>
                </CardContent>
              </Card>

              <Card className="p-6">
                <CardContent className="pt-0">
                  <h3 className="font-bold mb-3">¿Qué ocurre si el inversor no paga?</h3>
                  <p className="text-muted-foreground text-sm">
                    Todos nuestros inversores están verificados y ofrecemos seguro de impago incluido en el servicio.
                  </p>
                </CardContent>
              </Card>

              <Card className="p-6">
                <CardContent className="pt-0">
                  <h3 className="font-bold mb-3">¿Puedo recuperar mi propiedad?</h3>
                  <p className="text-muted-foreground text-sm">
                    Sí, el contrato especifica las condiciones de terminación anticipada y recuperación de la propiedad.
                  </p>
                </CardContent>
              </Card>

              <Card className="p-6">
                <CardContent className="pt-0">
                  <h3 className="font-bold mb-3">¿Qué reformas realizan?</h3>
                  <p className="text-muted-foreground text-sm">
                    Las reformas se acuerdan previamente. Pueden incluir desde actualizaciones cosméticas hasta reformas integrales.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center bg-primary/5 rounded-lg p-12">
            <h2 className="text-3xl font-bold mb-4">¿Listo para empezar?</h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Únete a cientos de propietarios que ya disfrutan de ingresos pasivos con Wivobe
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="px-8">
                Publicar mi Propiedad
              </Button>
              <Button variant="outline" size="lg" className="px-8">
                Hablar con un Asesor
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}