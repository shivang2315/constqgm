import {
  AmbientConstructionGlow,
  CinematicLoader,
} from "@/components/motion/MotionPrimitives";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { LandingSections } from "@/components/landing/LandingSections";

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <CinematicLoader />
      <AmbientConstructionGlow />
      <Navbar />
      <HeroSection />
      <LandingSections />
    </main>
  );
}
