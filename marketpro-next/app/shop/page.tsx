"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import FullHeader from "@/components/FullHeader";

interface Product {
  id: number;
  name: string;
  category: string;
  brand: string;
  price: number;
  rating: number;
  image: string;
  discount?: number;
  originalPrice?: number;
  sold?: number;
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // State chính - trigger API call
  const [filters, setFilters] = useState({
    danhmuc: "",
    locgia: "",
    thuonghieu: "",
    rating: ""
  });

  // State tạm - chỉ lưu giá trị đang chọn, chưa áp dụng
  const [tempFilters, setTempFilters] = useState({
    danhmuc: "",
    locgia: "",
    thuonghieu: "",
    rating: ""
  });

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.danhmuc) params.append("danhmuc", filters.danhmuc);
        if (filters.locgia) params.append("locgia", filters.locgia);
        if (filters.thuonghieu) params.append("thuonghieu", filters.thuonghieu);
        if (filters.rating) params.append("rating", filters.rating);

        const url = `http://localhost:4000/api/shop/products?${params.toString()}`;
        const res = await fetch(url);
        const json = await res.json();
        setProducts(json.data || []);
        setFilteredProducts(json.data || []);
      } catch (err) {
        setProducts([]);
        setFilteredProducts([]);
      }
      setLoading(false);
    }
    fetchProducts();
  }, [filters]);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({ ...tempFilters });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Red Header Bar - Trên cùng */}
      <div className="py-10 header-top bg-main-600 d-none d-lg-block">
        <div className="container container-lg">
          <div className="flex-wrap gap-8 flex-between">
            <ul className="flex-wrap gap-16 header-top__right flex-align">
              <li className="flex-align">
                <a className="text-sm text-center text-white-6 hover-text-white" href="#" title="Truy cập bán hàng">
                  <i className="ph-bold ph-storefront text-white-6"></i> Truy cập bán hàng
                </a>
              </li>
              <li className="flex-align">
                <a className="text-sm text-white-6 hover-text-white" href="#" title="Đăng ký đối tác">
                  <i className="ph-bold ph-handshake text-white-6"></i> Đăng ký đối tác
                </a>
              </li>
              <li className="flex-align">
                <a className="text-sm text-white-6 hover-text-white pe-1" href="#" title="Giới thiệu">
                  <i className="ph-bold ph-info text-white-6"></i> Giới thiệu về Siêu Thị Vina
                </a>
              </li>
              <li className="flex-align">
                <a className="text-sm text-white-6 hover-text-white" href="/contact" title="Liên hệ hỗ trợ">
                  <i className="ph-bold ph-chat-dots text-white-6"></i> Liên hệ hỗ trợ
                </a>
              </li>
            </ul>
            <ul className="flex-wrap gap-16 header-top__right flex-align">
              <li className="flex-shrink-0 d-block on-hover-item text-white-6">
                <button className="gap-4 text-sm category__button flex-align text-white-6 rounded-top" type="button" aria-expanded="false" title="Danh mục">
                  <span className="text-sm icon d-md-flex d-none">
                    <i className="ph ph-squares-four"></i>
                  </span>
                  <span className="d-sm-flex d-none">Danh mục</span>
                </button>
              </li>
              <li className="flex-align">
                <a className="text-sm text-white-6 hover-text-white" href="#" title="Tra cứu đơn hàng">
                  <i className="ph-bold ph-notepad"></i> Tra cứu đơn hàng
                </a>
              </li>
              <li className="flex-align">
                <a className="text-sm text-white-6 hover-text-white" href="/cart" title="Giỏ hàng">
                  <i className="ph-bold ph-shopping-cart"></i> Giỏ hàng
                  <span className="badge bg-success-600 rounded-circle ms-6">1</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Header - Logo, Search, Login - Simplified */}
      <header className="py-10 header-middle border-bottom border-neutral-40" style={{ overflow: "visible", position: "sticky", top: 0, zIndex: 300, background: "#fff" }}>
        <div className="container container-lg">
          <nav className="gap-8 header-inner flex-between align-items-center">
            <div className="logo">
              <a className="link" aria-label="Home" href="/">
                <img alt="Logo" width="140" height="40" src="/assets/images/logo/logo_nguyenban.png" style={{ maxHeight: "60px" }} />
              </a>
            </div>
            <div className="header-menu w-50 d-lg-block d-none">
              <div className="mx-20">
                <div className="position-relative w-100">
                  <form className="position-relative w-100">
                    <input
                      type="text"
                      className="py-10 text-sm shadow-none form-control fw-normal placeholder-italic bg-neutral-30 placeholder-fw-normal placeholder-light ps-30 pe-60"
                      placeholder="Thuốc giảm cân dành cho người béo..."
                      aria-label="Tìm kiếm sản phẩm"
                    />
                    <button
                      type="submit"
                      className="text-xl position-absolute top-50 translate-middle-y text-main-600 end-0 me-36 line-height-1"
                      aria-label="Tìm"
                    >
                      <i className="ph-bold ph-magnifying-glass"></i>
                    </button>
                  </form>
                </div>
              </div>
            </div>
            <div className="d-lg-block d-none position-relative" style={{ marginLeft: "0px" }}>
              <a
                className="gap-6 d-flex justify-content-center flex-align rounded-pill fw-medium"
                href="/account"
                style={{ background: "rgb(252, 233, 232)", color: "rgb(229, 57, 53)", transition: "background 0.2s, color 0.2s", fontSize: "0.98rem", padding: "7px 18px", minWidth: 0 }}
              >
                <i className="ph-bold ph-user" style={{ fontSize: "0.85rem" }}></i>
                <span style={{ fontSize: "0.98rem", marginLeft: "6px" }}>Đăng nhập</span>
              </a>
            </div>
          </nav>
        </div>
      </header>

      <div className="breadcrumb mb-0 pt-40 bg-main-two-60">
        <div className="container container-lg">
          <div className="breadcrumb-wrapper flex-between flex-wrap gap-16">
            <h6 className="mb-0">Danh sách sản phẩm</h6>
          </div>
        </div>
      </div>

      <section className="shop py-40 pb-0 fix-scale-100">
        <div className="container container-lg">
          <div className="row">
            <div className="col-lg-3">
              <form className="shop-sidebar" onSubmit={handleFilter}>
                <button
                  type="button"
                  title="Đóng bộ lọc"
                  className="shop-sidebar__close d-lg-none d-flex w-32 h-32 flex-center border border-gray-100 rounded-circle hover-bg-main-600 position-absolute inset-inline-end-0 me-10 mt-8 hover-text-white hover-border-main-600"
                >
                  <i className="ph ph-x"></i>
                </button>

                <div className="shop-sidebar__box border border-gray-100 rounded-8 p-26 pb-0 mb-32">
                  <h6 className="text-xl border-bottom border-gray-100 pb-16 mb-16">
                    Danh mục sản phẩm
                  </h6>
                  <ul className="max-h-540 overflow-y-auto scroll-sm">
                    {[
                      { value: "suc-khoe", label: "Sức khỏe (5)" },
                      { value: "thuc-pham-chuc-nang", label: "Thực phẩm chức năng (3)" },
                      { value: "cham-soc-ca-nhan", label: "Chăm sóc cá nhân (1)" },
                      { value: "lam-dep", label: "Làm đẹp (3)" },
                      { value: "dien-may", label: "Điện máy (0)" },
                      { value: "thiet-bi-y-te", label: "Thiết bị y tế (5)" },
                      { value: "bach-hoa", label: "Bách hóa (7)" },
                      { value: "noi-that-trang-tri", label: "Nội thất - Trang trí (0)" },
                      { value: "me-va-be", label: "Mẹ & bé (0)" },
                      { value: "thoi-trang", label: "Thời trang (0)" },
                      { value: "thuc-pham-do-an", label: "Thực phẩm - đồ ăn (2)" }
                    ].map((cat) => (
                      <li key={cat.value} className="mb-20">
                        <div className="form-check common-check common-radio">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="danhmuc"
                            id={cat.value}
                            value={cat.value}
                            checked={tempFilters.danhmuc === cat.value}
                            onChange={(e) => setTempFilters({ ...tempFilters, danhmuc: e.target.value })}
                          />
                          <label className="form-check-label" htmlFor={cat.value}>
                            {cat.label}
                          </label>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="shop-sidebar__box border border-gray-100 rounded-8 p-26 pb-0 mb-32">
                  <h6 className="text-xl border-bottom border-gray-100 pb-16 mb-24">
                    Lọc theo giá tiền
                  </h6>
                  <ul className="max-h-540 overflow-y-auto scroll-sm">
                    {[
                      { value: "low100", label: "Dưới 100.000đ" },
                      { value: "to200", label: "100.000đ - 200.000đ" },
                      { value: "to300", label: "200.000đ - 300.000đ" },
                      { value: "to500", label: "300.000đ - 500.000đ" },
                      { value: "to700", label: "500.000đ - 700.000đ" },
                      { value: "to1000", label: "700.000đ - 1.000.000đ" },
                      { value: "high1000", label: "Trên 1.000.000đ" }
                    ].map((price) => (
                      <li key={price.value} className="mb-24">
                        <div className="form-check common-check common-radio">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="locgia"
                            id={price.value}
                            value={price.value}
                            checked={tempFilters.locgia === price.value}
                            onChange={(e) => setTempFilters({ ...tempFilters, locgia: e.target.value })}
                          />
                          <label className="form-check-label" htmlFor={price.value}>
                            {price.label}
                          </label>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="shop-sidebar__box border border-gray-100 rounded-8 p-26 pb-0 mb-32">
                  <h6 className="text-xl border-bottom border-gray-100 pb-16 mb-24">
                    Lọc theo thương hiệu
                  </h6>
                  <ul className="max-h-540 overflow-y-auto scroll-sm">
                    {[
                      { value: "Trung Tâm Bán Hàng Siêu Thị Vina", label: "Trung Tâm Bán Hàng Siêu Thị Vina" },
                      { value: "C'CHOI", label: "C'CHOI" },
                      { value: "ACACI LABS", label: "ACACI LABS" }
                    ].map((brand) => (
                      <li key={brand.value} className="mb-16">
                        <div className="form-check common-check common-radio">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="thuonghieu"
                            id={`brand-${brand.value}`}
                            value={brand.value}
                            checked={tempFilters.thuonghieu === brand.value}
                            onChange={(e) => setTempFilters({ ...tempFilters, thuonghieu: e.target.value })}
                          />
                          <label className="form-check-label" htmlFor={`brand-${brand.value}`}>
                            {brand.label}
                          </label>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="shop-sidebar__box rounded-8 flex-align justify-content-between mb-32">
                  <button
                    title="Lọc sản phẩm"
                    type="submit"
                    className="btn border-main-600 text-main-600 hover-bg-main-600 hover-border-main-600 hover-text-white rounded-8 px-32 py-12"
                  >
                    Lọc sản phẩm
                  </button>
                  <button
                    type="button"
                    className="btn border-gray-400 text-gray-700 hover-bg-gray-100 rounded-8 px-32 py-12 ms-8"
                    onClick={() => {
                      setTempFilters({ danhmuc: "", locgia: "", thuonghieu: "", rating: "" });
                      setFilters({ danhmuc: "", locgia: "", thuonghieu: "", rating: "" });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Xóa lọc
                  </button>
                </div>

                <div className="shop-sidebar__box rounded-8">
                  <a href="https://shopee.tw">
                    <img className="rounded-8 w-100" src="/assets/images/bg/shoppe.jpg" alt="Shopee Banner" />
                  </a>
                </div>
              </form>
            </div>

            <div className="col-lg-9">
              {loading ? (
                <p className="text-center">Đang tải sản phẩm...</p>
              ) : (
                <>
                  <div className="row g-12">
                    {filteredProducts.length === 0 ? (
                      <div className="col-12">
                        <p className="text-center">Không có sản phẩm nào phù hợp với bộ lọc của bạn.</p>
                      </div>
                    ) : (
                      filteredProducts.map((p) => (
                        <div key={p.id} className="col-xxl-3 col-xl-3 col-lg-4 col-xs-6">
                          <div className="product-card h-100 border border-gray-100 hover-border-main-600 rounded-6 position-relative transition-2">
                            <Link href={`/san-pham/${p.id}`} className="flex-center rounded-8 bg-gray-50 position-relative">
                              <img src={p.image} alt={p.name} className="w-100 rounded-top-2" />
                            </Link>
                            <div className="product-card__content w-100 h-100 align-items-stretch flex-column justify-content-between d-flex mt-10 px-10 pb-8">
                              <div>
                                <h6 className="title text-lg fw-semibold mt-2 mb-2">
                                  <Link href={`/san-pham/${p.id}`} className="link text-line-2" tabIndex={0}>
                                    {p.name}
                                  </Link>
                                </h6>
                                <div className="flex-align justify-content-between mt-10">
                                  <div className="flex-align gap-6">
                                    <span className="text-xs fw-medium text-gray-500">Đánh giá</span>
                                    <span className="text-xs fw-medium text-gray-500">
                                      {p.rating} <i className="ph-fill ph-star text-warning-600"></i>
                                    </span>
                                  </div>
                                  {p.sold && (
                                    <div className="flex-align gap-4">
                                      <span className="text-xs fw-medium text-gray-500">{p.sold}</span>
                                      <span className="text-xs fw-medium text-gray-500">Đã bán</span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="product-card__price mt-5">
                                {p.discount && p.originalPrice && (
                                  <div className="flex-align gap-4 text-main-two-600">
                                    <i className="ph-fill ph-seal-percent text-sm"></i> -{p.discount}%
                                    <span className="text-gray-400 text-sm fw-semibold text-decoration-line-through">
                                      {p.originalPrice.toLocaleString()} đ
                                    </span>
                                  </div>
                                )}
                                <span className="text-heading text-lg fw-semibold">
                                  {p.price.toLocaleString()} đ
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <ul className="pagination flex-center flex-wrap gap-12 mt-40">
                    <li className="page-item">
                      <button className="page-link">
                        <i className="ph ph-caret-left"></i>
                      </button>
                    </li>
                    <li className="page-item active">
                      <button className="page-link">1</button>
                    </li>
                    <li className="page-item">
                      <button className="page-link">2</button>
                    </li>
                    <li className="page-item">
                      <button className="page-link">
                        <i className="ph ph-caret-right"></i>
                      </button>
                    </li>
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
