"use client";
import React, { useEffect, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import FeaturedProductsSection from "@/components/FeaturedProductsSection"; // best_products
import LatestProductsSection from "@/components/LatestProductsSection";
import MostInterestedSection from "@/components/MostInterestedSection";
import BannerTwo from "@/components/BannerTwo";
import FeatureSection from "@/components/FeatureSection";
import FullHeader from "@/components/FullHeader";
import PreloaderFix from "@/components/PreloaderFix";
import OverlayLayers from "@/components/OverlayLayers";
import ScrollTopProgress from "@/components/ScrollTopProgress";
import SearchOverlay from "@/components/SearchOverlay";
import MobileMenu from "@/components/MobileMenu";
import Reveal from "@/components/Reveal";
import { motion } from "framer-motion";
import TopDealsSection from "@/components/TopDealsSection";
import GiftEventsSection from "@/components/GiftEventsSection";
import TopBrandsSection from "@/components/TopBrandsSection";
import TopCategoriesProducts from "@/components/TopCategoriesProducts";

// types for jQuery-like object (minimal)
// Loại bỏ các kiểu tạm cho jQuery slick (đã chuyển sang Swiper)

export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // UI state: overlays
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // (Không còn dùng API fetch hay jQuery slick ở Top Deals)


  // =========== Swiper Settings =============
  // Ref Swiper với kiểu rõ ràng để tránh 'any'
  const swiperRef = useRef<SwiperType | null>(null);


  // Body scroll lock when overlays open
  useEffect(() => {
    if (!mounted) return;
    const lock = isSearchOpen || isMobileMenuOpen;
    const prev = document.body.style.overflow;
    document.body.style.overflow = lock ? "hidden" : prev || "";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, isSearchOpen, isMobileMenuOpen]);

  // Delegated open triggers (optional)
  useEffect(() => {
    if (!mounted) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (target.closest?.(".js-open-search")) {
        e.preventDefault();
        setIsSearchOpen(true);
      } else if (target.closest?.(".js-open-menu")) {
        e.preventDefault();
        setIsMobileMenuOpen(true);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [mounted]);

  // Dọn cảnh báo: loại bỏ BRANDS, handleImgError, cartCount vì không dùng trong trang này

  if (!mounted) return null;

  return (
    <>
      {/* Overlay, preloader, scroll, search, mobile menu giữ nguyên, KHÔNG render logo/tìm kiếm/tài khoản ở đầu trang nữa */}
      <PreloaderFix />
      <OverlayLayers
        showOverlay={isSearchOpen}
        showSideOverlay={isMobileMenuOpen}
        onOverlayClick={() => setIsSearchOpen(false)}
        onSideOverlayClick={() => setIsMobileMenuOpen(false)}
      />
      <ScrollTopProgress />
      <SearchOverlay visible={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <MobileMenu visible={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      {/* Chỉ render header template sau thanh top đỏ */}
      <FullHeader showClassicTopBar={true} showTopNav={false} showCategoriesBar={false} />

      <main id="main-content" role="main" className="home-two">

        {/* ============================ Banner Section =============================== */}
        <BannerTwo />
        {/* ============================ Banner Section End =============================== */}

        {/* ============================ promotional banner Start ========================== */}
        <FeatureSection />
        {/* ============================ promotional banner End ========================== */}

        {/* ========================= TOP DEALS * SIÊU RẺ ================================ */}

        <TopDealsSection title="Top deal • Siêu rẻ" perPage={10} />
        {/* ========================= TOP DEALS * SIÊU RẺ End ================================ */}

        {/* ========================= QUÀ TẶNG ================================ */}
        <GiftEventsSection />
        {/* ========================= QUÀ TẶNG End ================================ */}

        {/* ========================= 3 Small Banners ============================== */}
        <div className="container mt-10 container-lg mb-70">
          <div className="row">
            <div className="col-lg-4">
              <div className="rounded-5">
                <a href="#" className="p-0 m-0">
                  <img
                    src="/assets/images/bg/shopee-04.webp"
                    alt="Banner 1"
                    className="banner-img w-100 h-100 object-fit-cover rounded-10"
                  />
                </a>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="rounded-5">
                <a href="#" className="p-0 m-0">
                  <img
                    src="/assets/images/bg/shopee-06.jpg"
                    alt="Banner 2"
                    className="banner-img w-100 h-100 object-fit-cover rounded-10"
                  />
                </a>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="rounded-5">
                <a href="#" className="p-0 m-0">
                  <img
                    src="/assets/images/bg/shopee-07.jpg"
                    alt="Banner 3"
                    className="banner-img w-100 h-100 object-fit-cover rounded-10"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ========================= DANH MỤC HÀNG ĐẦU ================================ */}
        <section className="mt-10 overflow-hidden trending-productss fix-scale-80">
          <div className="container px-0 container-lg">
            <div className="p-24 border border-gray-100 rounded-8">
              <TopCategoriesProducts />
            </div>
          </div>
        </section>
        {/* ========================= DANH MỤC HÀNG ĐẦU End ================================ */}

        {/* ========================= Banner Image ============================== */}
        <div className="container px-0 mt-10 container-lg">
          <div className="rounded-10">
            <a href="#" className="p-0 m-0 d-block">
              <img
                src="/assets/images/bg/shopee-05.jpg"
                alt="Banner"
                className="banner-img w-100 object-fit-cover rounded-10"
              />
            </a>
          </div>
        </div>
        {/* ========================= Banner Image End ============================== */}

        {/* ========================= THƯƠNG HIỆU HÀNG ĐẦU ================================ */}
        <TopBrandsSection />
        {/* ========================= THƯƠNG HIỆU HÀNG ĐẦU End ================================ */}

        {/* ========================= Featured Products ============================ */}
        <FeaturedProductsSection />

        {/* ========================= Super Discount =============================== */}
        <div className="">
          <div className="container px-0 container-lg">
            <div className="py-20 border border-dashed border-main-500 bg-main-50 rounded-8 d-flex align-items-center justify-content-evenly">
              <p className="h6 text-main-600 fw-normal">
                Áp dụng mã giảm giá ưu đãi cho{" "}
                <a
                  href="#"
                  className="fw-bold text-decoration-underline text-main-600 hover-text-decoration-none hover-text-primary-600"
                >
                  thành viên mới
                </a>
              </p>
              <div className="position-relative">
                <button className="px-32 py-10 text-white border-0 copy-coupon-btn text-uppercase bg-main-600 rounded-pill hover-bg-main-800">
                  SIEUTHIVINA2025
                  <i className="text-lg ph ph-file-text line-height-1"></i>
                </button>
                <span className="px-16 py-6 mb-8 text-xs text-white copy-text bg-main-600 fw-normal position-absolute rounded-pill bottom-100 start-50 translate-middle-x min-w-max" style={{ display: "none" }}></span>
              </div>
              <p className="text-md text-main-600 fw-normal">
                Áp dụng giảm giá đến{" "}
                <span className="fw-bold text-main-600">20% </span>
                tổng giá trị mỗi đơn hàng
              </p>
            </div>
          </div>
        </div>

        {/* Hàng mới chào sân */}
        <LatestProductsSection />

        {/* Được quan tâm nhiều nhất */}
        <MostInterestedSection />
      </main>
    </>
  );
}
