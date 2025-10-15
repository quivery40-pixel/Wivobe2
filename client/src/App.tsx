import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { Suspense, lazy } from "react";
import { FloatingAIAssistant } from "@/components/floating-ai-assistant";

// Critical components - loaded immediately
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Properties from "@/pages/properties";
import PropertyDetail from "@/pages/property-detail";
import PublishProperty from "@/pages/publish-property";
import OwnerDashboard from "@/pages/owner-dashboard";
import InvestorDashboard from "@/pages/investor-dashboard";
import UserTypeSelection from "@/pages/user-type-selection";
import LoginPage from "@/pages/login";
import WelcomePage from "@/pages/welcome";
import Propietarios from "@/pages/propietarios";
import Inversores from "@/pages/inversores";
import LoginRequired from "@/pages/login-required";

// Non-critical components - lazy loaded for better performance
const Blog = lazy(() => import("@/pages/blog"));
const Calculadoras = lazy(() => import("@/pages/calculadoras"));
const CasosExito = lazy(() => import("@/pages/casos-exito"));
const MapaPropiedades = lazy(() => import("@/pages/mapa-propiedades"));
const CentroFormacion = lazy(() => import("@/pages/centro-formacion"));
const ValorarPropiedad = lazy(() => import("@/pages/valorar-propiedad"));
const GuiaPropietarios = lazy(() => import("@/pages/guia-propietarios"));
const BuscarInversores = lazy(() => import("@/pages/buscar-inversores"));
const ApartmentReform = lazy(() => import("@/pages/apartment-reform"));
const Settings = lazy(() => import("@/pages/settings"));

// Loading component for Suspense
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Cargando página...</p>
      </div>
    </div>
  );
}


function Router() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading ? (
        // Show loading state
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Cargando...</p>
          </div>
        </div>
      ) : !isAuthenticated ? (
        <>
          <Route path="/login" component={LoginPage} />
          <Route path="/welcome" component={WelcomePage} />
          <Route path="/" component={Landing} />
          <Route path="/propietarios" component={Propietarios} />

          <Route path="/inversores" component={Inversores} />
          <Route path="/blog" component={() => <Suspense fallback={<PageLoader />}><Blog /></Suspense>} />
          <Route path="/calculadoras" component={() => <Suspense fallback={<PageLoader />}><Calculadoras /></Suspense>} />
          <Route path="/calculadora-rentabilidad" component={() => <Suspense fallback={<PageLoader />}><Calculadoras /></Suspense>} />
          <Route path="/calculadora-roi" component={() => <Suspense fallback={<PageLoader />}><Calculadoras /></Suspense>} />

          <Route path="/casos-exito" component={() => <Suspense fallback={<PageLoader />}><CasosExito /></Suspense>} />





          <Route path="/mapa-propiedades" component={() => <Suspense fallback={<PageLoader />}><MapaPropiedades /></Suspense>} />
          <Route path="/centro-formacion" component={() => <Suspense fallback={<PageLoader />}><CentroFormacion /></Suspense>} />
          <Route path="/financiacion-inversores" component={Inversores} />
          <Route path="/analisis-mercado" component={() => <Suspense fallback={<PageLoader />}><CentroFormacion /></Suspense>} />
          <Route path="/valorar-propiedad" component={() => <Suspense fallback={<PageLoader />}><ValorarPropiedad /></Suspense>} />
          <Route path="/guia-propietarios" component={() => <Suspense fallback={<PageLoader />}><GuiaPropietarios /></Suspense>} />
          <Route path="/buscar-inversores" component={() => <Suspense fallback={<PageLoader />}><BuscarInversores /></Suspense>} />
          <Route path="/properties" component={Properties} />
          {/* Protected routes - show login required page */}
          <Route path="/properties/:id" component={LoginRequired} />
          <Route path="/apartment-reform/:id" component={LoginRequired} />
          <Route path="/owner-dashboard" component={LoginRequired} />
          <Route path="/investor-dashboard" component={LoginRequired} />
          <Route path="/publish" component={LoginRequired} />
          <Route path="/settings" component={LoginRequired} />
        </>
      ) : !user?.userType ? (
        <>
          {/* User needs to select their account type */}
          <Route path="/welcome" component={WelcomePage} />
          <Route path="/select-user-type" component={UserTypeSelection} />
          <Route path="/properties" component={Properties} />
          <Route path="/properties/:id" component={PropertyDetail} />
          <Route path="/" component={UserTypeSelection} />
        </>
      ) : (
        <>
          {/* Redirect auth routes to dashboard for authenticated users */}
          <Route 
            path="/welcome" 
            component={() => <Redirect to={user?.userType === 'owner' ? '/owner-dashboard' : '/investor-dashboard'} />} 
          />
          <Route 
            path="/login" 
            component={() => <Redirect to={user?.userType === 'owner' ? '/owner-dashboard' : '/investor-dashboard'} />} 
          />
          <Route 
            path="/dashboard" 
            component={() => <Redirect to={user?.userType === 'owner' ? '/owner-dashboard' : '/investor-dashboard'} />} 
          />
          <Route path="/" component={Landing} />
          <Route path="/properties" component={Properties} />
          <Route path="/properties/:id" component={PropertyDetail} />
          <Route path="/apartment-reform/:id" component={() => <Suspense fallback={<PageLoader />}><ApartmentReform /></Suspense>} />
          <Route path="/publish" component={PublishProperty} />
          <Route path="/owner-dashboard" component={OwnerDashboard} />
          <Route path="/investor-dashboard" component={InvestorDashboard} />
          <Route path="/settings" component={() => <Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
          <Route path="/propietarios" component={Propietarios} />

          <Route path="/inversores" component={Inversores} />
          <Route path="/blog" component={() => <Suspense fallback={<PageLoader />}><Blog /></Suspense>} />
          <Route path="/calculadoras" component={() => <Suspense fallback={<PageLoader />}><Calculadoras /></Suspense>} />
          <Route path="/calculadora-rentabilidad" component={() => <Suspense fallback={<PageLoader />}><Calculadoras /></Suspense>} />
          <Route path="/calculadora-roi" component={() => <Suspense fallback={<PageLoader />}><Calculadoras /></Suspense>} />

          <Route path="/casos-exito" component={() => <Suspense fallback={<PageLoader />}><CasosExito /></Suspense>} />





          <Route path="/mapa-propiedades" component={() => <Suspense fallback={<PageLoader />}><MapaPropiedades /></Suspense>} />
          <Route path="/centro-formacion" component={() => <Suspense fallback={<PageLoader />}><CentroFormacion /></Suspense>} />
          <Route path="/financiacion-inversores" component={Inversores} />
          <Route path="/analisis-mercado" component={() => <Suspense fallback={<PageLoader />}><CentroFormacion /></Suspense>} />
          <Route path="/valorar-propiedad" component={() => <Suspense fallback={<PageLoader />}><ValorarPropiedad /></Suspense>} />
          <Route path="/guia-propietarios" component={() => <Suspense fallback={<PageLoader />}><GuiaPropietarios /></Suspense>} />
          <Route path="/buscar-inversores" component={() => <Suspense fallback={<PageLoader />}><BuscarInversores /></Suspense>} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <FloatingAIAssistant />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
