import '../styles/landing-global.css';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import TrustStatement from '../components/TrustStatement';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import WhyScamSignal from '../components/WhyScamSignal';
import CommunityIntelligence from '../components/CommunityIntelligence';
import HelpCentre from '../components/HelpCentre';
import ScamAwareness from '../components/ScamAwareness';
import FinalCTA from '../components/FinalCTA';
import Footer from '../components/Footer';

export default function LandingPage() {
  return (
    <div className="ss-landing">
      <Navbar />
      <main>
        <Hero />
        <TrustStatement />
        <Features />
        <HowItWorks />
        <WhyScamSignal />
        <CommunityIntelligence />
        <HelpCentre />
        <ScamAwareness />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}