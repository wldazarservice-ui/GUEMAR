import Navbar from '../components/vitrine/Navbar';
import HeroSection from '../components/vitrine/HeroSection';
import ServicesSection from '../components/vitrine/ServicesSection';
import AboutSection from '../components/vitrine/AboutSection';
import ProjectsSection from '../components/vitrine/ProjectsSection';
import ContactSection from '../components/vitrine/ContactSection';
import FAQSection from '../components/vitrine/FAQSection';
import Footer from '../components/vitrine/Footer';

export default function VitrinePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <ServicesSection />
      <AboutSection />
      <ProjectsSection />
      <FAQSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
