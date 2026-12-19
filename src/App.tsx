import { SmoothScroll } from "@/components/smooth-scroll";
import { Preloader } from "@/components/preloader";
import { Navbar } from "@/components/navbar";
import { FloatingDM } from "@/components/floating-dm";
import { Hero } from "@/components/sections/hero";
import { Styles } from "@/components/sections/styles";
import { Signature } from "@/components/sections/signature";
import { Process } from "@/components/sections/process";
import { Rack } from "@/components/sections/rack";
import { Film } from "@/components/sections/film";
import { Reels } from "@/components/sections/reels";
import { Groom } from "@/components/sections/groom";
import { Visit } from "@/components/sections/visit";

export default function App() {
  return (
    <>
      <SmoothScroll />
      <Preloader />
      <Navbar />
      <main>
        <Hero />
        <Styles />
        <Signature />
        <Process />
        <Rack />
        <Film />
        <Reels />
        <Groom />
        <Visit />
      </main>
      <FloatingDM />
    </>
  );
}
