import { Button } from "@/components/ui/button";
import { Home, ArrowLeft, Search } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Custom CSS for animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
          }
          
          @keyframes float-delayed {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-30px) rotate(-180deg); }
          }
          
          @keyframes float-slow {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-15px) scale(1.1); }
          }
          
          @keyframes bounce-slow {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          
          @keyframes pulse-slow {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.8; }
          }
          
          @keyframes fade-in-up {
            0% {
              opacity: 0;
              transform: translateY(30px);
            }
            100% {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes shimmer {
            0% { transform: translateX(-100%) skewX(-12deg); }
            100% { transform: translateX(200%) skewX(-12deg); }
          }
          
          .animate-float {
            animation: float 6s ease-in-out infinite;
          }
          
          .animate-float-delayed {
            animation: float-delayed 8s ease-in-out infinite;
          }
          
          .animate-float-slow {
            animation: float-slow 10s ease-in-out infinite;
          }
          
          .animate-bounce-slow {
            animation: bounce-slow 2s ease-in-out infinite;
          }
          
          .animate-pulse-slow {
            animation: pulse-slow 3s ease-in-out infinite;
          }
          
          .animate-fade-in-up {
            animation: fade-in-up 1s ease-out forwards;
            opacity: 0;
          }
          
          .animate-shimmer {
            animation: shimmer 2s ease-out;
          }
          
          .animation-delay-200 {
            animation-delay: 0.2s;
          }
          
          .animation-delay-300 {
            animation-delay: 0.3s;
          }
          
          .animation-delay-500 {
            animation-delay: 0.5s;
          }
          
          .animation-delay-700 {
            animation-delay: 0.7s;
          }
          
          .number-glow {
            text-shadow: 0 0 20px rgba(59, 130, 246, 0.5);
          }
          
          .hover-lift {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }
          
          .hover-lift:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          }
          
          /* Accessibility: Respect reduced motion preference */
          @media (prefers-reduced-motion: reduce) {
            .animate-float,
            .animate-float-delayed,
            .animate-float-slow,
            .animate-bounce-slow,
            .animate-pulse-slow,
            .animate-shimmer,
            .animate-fade-in-up {
              animation: none;
              opacity: 1;
              transform: none;
            }
          }
        `
      }} />

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="animate-float absolute top-20 left-10 w-20 h-20 bg-blue-200 dark:bg-blue-800 rounded-full opacity-20"></div>
        <div className="animate-float-delayed absolute top-40 right-20 w-32 h-32 bg-purple-200 dark:bg-purple-800 rounded-full opacity-20"></div>
        <div className="animate-float-slow absolute bottom-40 left-20 w-16 h-16 bg-pink-200 dark:bg-pink-800 rounded-full opacity-20"></div>
        <div className="animate-float absolute bottom-20 right-40 w-24 h-24 bg-indigo-200 dark:bg-indigo-800 rounded-full opacity-20"></div>
        <div className="animate-float-delayed absolute top-60 left-1/2 w-12 h-12 bg-green-200 dark:bg-green-800 rounded-full opacity-20"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-2xl mx-auto">
          {/* Animated 404 Numbers */}
          <div className="mb-8 relative">
            <h1 className="text-8xl md:text-9xl lg:text-[12rem] font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400 animate-pulse-slow select-none number-glow">
              4
              <span className="inline-block animate-bounce-slow">0</span>
              4
            </h1>
            {/* Glowing background effect */}
            <div className="absolute inset-0 text-8xl md:text-9xl lg:text-[12rem] font-black text-blue-600/10 dark:text-blue-400/10 blur-sm -z-10">
              404
            </div>
          </div>

          {/* Error Message */}
          <div className="mb-8 space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white animate-fade-in-up">
              ¡Oops! Página no encontrada
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 animate-fade-in-up animation-delay-200">
              La página que buscas parece haberse mudado a una dimensión paralela
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 animate-fade-in-up animation-delay-300">
              Pero no te preocupes, podemos ayudarte a encontrar tu camino de vuelta
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up animation-delay-500">
            <Button
              onClick={() => setLocation('/')}
              className="group relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-full hover-lift"
              data-testid="button-home"
            >
              <div className="flex items-center space-x-2 relative z-10">
                <Home className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span>Ir al Inicio</span>
              </div>
              {/* Shimmer effect on hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shimmer"></div>
            </Button>

            <Button
              variant="outline"
              onClick={() => window.history.back()}
              className="group px-8 py-3 rounded-full border-2 border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400 hover-lift"
              data-testid="button-back"
            >
              <div className="flex items-center space-x-2">
                <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                <span>Volver Atrás</span>
              </div>
            </Button>

            <Button
              variant="ghost"
              onClick={() => setLocation('/properties')}
              className="group px-8 py-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 hover-lift"
              data-testid="button-search"
            >
              <div className="flex items-center space-x-2">
                <Search className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span>Buscar Propiedades</span>
              </div>
            </Button>
          </div>

          {/* Fun Facts Card */}
          <div className="mt-12 p-6 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700 animate-fade-in-up animation-delay-700 hover-lift">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              💡 <strong>¿Sabías que?</strong>
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-300">
              El error 404 fue creado en 1992 en el CERN. Su nombre viene del número de la oficina donde estaban los servidores web originales.
            </p>
          </div>

          {/* Additional Help */}
          <div className="mt-8 text-xs text-gray-400 dark:text-gray-500 animate-fade-in-up animation-delay-700">
            <p>Si crees que esto es un error, por favor contacta a soporte</p>
          </div>
        </div>
      </div>
    </div>
  );
}