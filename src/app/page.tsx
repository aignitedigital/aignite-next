import { Suspense } from "react";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Services from "@/components/Services";
import WorkSection from "@/components/WorkSection";
import Process from "@/components/Process";
import Testimonials from "@/components/Testimonials";
import AiCta from "@/components/AiCta";
import Faq from "@/components/Faq";
import Contact from "@/components/Contact";
import { jsonLd } from "@/lib/jsonld";

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <main>
        <Hero />
        <About />
        <Services />
        <Suspense fallback={<section id="work" />}>
          <WorkSection />
        </Suspense>
        <Process />
        <Testimonials />
        <AiCta />
        <Faq />
        <Contact />
      </main>
    </>
  );
}
