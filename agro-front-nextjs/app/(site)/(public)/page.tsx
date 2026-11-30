import { BannerHomeApp } from "@/features/components/home";
import { MachineryStrip } from "@/features/components/home/machinery-strip/MachineryStrip";
import { FeaturedSection } from "@/features/components/home/publicaciones-destacadas/FeaturedSection";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans">

      <BannerHomeApp/>

      {/* <MachineryStrip /> */}

      <FeaturedSection />
      
    </div>
  );
}
