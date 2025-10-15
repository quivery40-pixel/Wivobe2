export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-4"> {/* reducido py */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6"> {/* gap reducido */}
          {/* Logo y descripción */}
          <div className="col-span-1 md:col-span-2">
            <img
              src="https://storage.googleapis.com/msgsndr/BAcNNFNCQAcoDFBAm29A/media/68c06068210e43076f09bc7e.png"
              alt="Wivobe Logo"
              className="max-w-[240px] mb-2"
            />
          </div>

          {/* Secciones */}
          <div>
            <h4 className="text-white font-semibold mb-2">Para Propietarios</h4>
            <ul className="space-y-1">
              <li><a href="#" className="hover:text-white transition">Cómo funciona</a></li>
              <li><a href="#" className="hover:text-white transition">Publicar propiedad</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-2">Para Inversores</h4>
            <ul className="space-y-1">
              <li><a href="#" className="hover:text-white transition">Buscar propiedades</a></li>
              <li><a href="#" className="hover:text-white transition">Financiación</a></li>
              <li><a href="#" className="hover:text-white transition">ROI Calculator</a></li>
              <li><a href="#" className="hover:text-white transition">Hipotecas</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-2">Empresa</h4>
            <ul className="space-y-1">
              <li><a href="#" className="hover:text-white transition">Sobre nosotros</a></li>
              <li><a href="#" className="hover:text-white transition">Blog</a></li>
              <li><a href="#" className="hover:text-white transition">Prensa</a></li>
              <li><a href="#" className="hover:text-white transition">Contacto</a></li>
            </ul>
          </div>
        </div>

        {/* Footer inferior */}
        <div className="border-t border-gray-800 mt-6 pt-4 flex flex-col md:flex-row items-center justify-between text-sm">
          <p className="mb-2 md:mb-0">
            &copy; 2024 Wivobe. Todos los derechos reservados.
          </p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-white transition">Términos</a>
            <a href="#" className="hover:text-white transition">Privacidad</a>
            <a href="#" className="hover:text-white transition">Cookies</a>
          </div>
        </div>

        {/* Redes sociales */}
        <div className="mt-4 flex justify-center space-x-4">
          <a href="#" aria-label="Facebook" className="hover:text-white transition">
            <i className="fab fa-facebook-f"></i>
          </a>
          <a href="#" aria-label="Twitter" className="hover:text-white transition">
            <i className="fab fa-twitter"></i>
          </a>
          <a href="#" aria-label="LinkedIn" className="hover:text-white transition">
            <i className="fab fa-linkedin-in"></i>
          </a>
        </div>
      </div>
    </footer>
  );
}
