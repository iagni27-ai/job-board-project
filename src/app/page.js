import { Suspense } from "react";
import HeroSection from "@/components/home/HeroSection";
import PopularCategories from "@/components/home/PopularCategories";
import LatestJobs from "@/components/home/LatestJobs";

export default function Home() {
  return (
    <>
      <HeroSection />

      <Suspense
        fallback={
          <p className="py-14 text-center text-sm text-[#766e63]">
            Memuat kategori...
          </p>
        }
      >
        <PopularCategories />
      </Suspense>

      <Suspense
        fallback={
          <p className="py-14 text-center text-sm text-[#766e63]">
            Memuat lowongan...
          </p>
        }
      >
        <LatestJobs />
      </Suspense>
    </>
  );
}