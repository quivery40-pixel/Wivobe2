import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/navbar";
import NavbarConLogin from "@/components/navbar_conlogin";
import Footer from "@/components/footer";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {isAuthenticated ? <NavbarConLogin /> : <Navbar />}
      {children}
      <Footer />
    </div>
  );
}
