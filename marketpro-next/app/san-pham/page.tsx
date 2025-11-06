"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import FullHeader from "@/components/FullHeader";

type Product = {
  id: number;
  name: string;
  slug: string;
  originalPrice: number;
  discount: number;
  sold: number;
  rating: number;
  brand: string;
  categories: string[];
  image: string;
};

type Category = {
  id: number;
  ten: string;
  slug: string;
  logo: string;
  parent: string;
  trangthai: string;
  tong_sanpham: number;
};

type PriceRange = {
  label: string;
  min: number;
  max: number | null;
  value: string;
};

type Brand = {
  id: number;
  ten: string;
  slug: string;
};

type ApiResponse = (Product | { 
  danhmucs: Category[]; 
  price_ranges: PriceRange[]; 
  thuonghieus: Brand[]; 
})[];

// const API =  process.env.NEXT_PUBLIC_TEMP_HOST_API ?? "http://148.230.100.215";

const API =  process.env.NEXT_PUBLIC_TEMP_HOST_API; 
const EndPoint =  "/api-san-pham";
const Dirpart =  "/storage/";

function numberWithDots(n: number) {
  try {
    return new Intl.NumberFormat("vi-VN").format(n);
  } catch {
    return String(n);
  }
}

function getStarRating(rating: number) {
  return Array.from({ length: 5 }).map((_, i) => (
    <span
      key={i}
      className={`text-xs d-flex ${
        i < Math.round(rating) ? "text-warning-600" : "text-gray-300"
      }`}
    >
      <i className="ph-fill ph-star" />
    </span>
  ));
}

export default function Page() {
  const router = useRouter();
  const qs = useSearchParams();

  // ---- state ----
  const [categories, setCategories] = useState<Category[]>([]);
  const [priceRanges, setPriceRanges] = useState<PriceRange[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const page = Number(qs.get("page") || 1);
  const perPage = Number(qs.get("per_page") || 24);
  const category = qs.get("category") || "";
  const q = qs.get("q") || "";
  const sort = qs.get("sort") || "recent";
  const priceMin = qs.get("price_min") || "";
  const priceMax = qs.get("price_max") || "";
  const brand = qs.get("brand") || "";

  // ---- fetch data from API ----
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API}${EndPoint}`, {
          cache: "no-store",
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result: ApiResponse = await response.json();
        
        // Tách dữ liệu sản phẩm và filter từ response
        const products: Product[] = [];
        let categoriesData: Category[] = [];
        let priceRangesData: PriceRange[] = [];
        let brandsData: Brand[] = [];

        result.forEach(item => {
          if ('id' in item) {
            // Đây là sản phẩm
            products.push(item);
          } else if ('danhmucs' in item) {
            // Đây là dữ liệu filter
            categoriesData = item.danhmucs;
            priceRangesData = item.price_ranges;
            brandsData = item.thuonghieus;
          }
        });

        setCategories(categoriesData);
        setPriceRanges(priceRangesData);
        setBrands(brandsData);

        // Apply filters based on query parameters
        let filteredProducts = products;

        // Filter by search query
        if (q) {
          filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(q.toLowerCase())
          );
        }

        // Filter by category
        if (category) {
          const categoryIds = category.split(',').map(id => parseInt(id));
          filteredProducts = filteredProducts.filter(product => {
            // Kiểm tra nếu sản phẩm thuộc danh mục được chọn
            // Giả sử mỗi sản phẩm có category IDs trong categories array
            // Bạn có thể cần điều chỉnh logic này dựa trên cấu trúc dữ liệu thực tế
            return product.categories.some(catName => {
              const category = categoriesData.find(c => c.ten === catName);
              return category && categoryIds.includes(category.id);
            });
          });
        }

        // Filter by brand
        if (brand) {
          const brandIds = brand.split(',').map(id => parseInt(id));
          filteredProducts = filteredProducts.filter(product => {
            const brandObj = brandsData.find(b => b.ten === product.brand);
            return brandObj && brandIds.includes(brandObj.id);
          });
        }

        // Filter by price range
        if (priceMin || priceMax) {
          const min = priceMin ? Number(priceMin) : 0;
          const max = priceMax ? Number(priceMax) : Number.MAX_SAFE_INTEGER;
          
          filteredProducts = filteredProducts.filter(product => {
            const discountedPrice = product.discount > 0 
              ? product.originalPrice * (1 - product.discount / 100)
              : product.originalPrice;
            return discountedPrice >= min && discountedPrice <= max;
          });
        }

        // Apply sorting
        filteredProducts = filteredProducts.sort((a, b) => {
          const priceA = a.discount > 0 ? a.originalPrice * (1 - a.discount / 100) : a.originalPrice;
          const priceB = b.discount > 0 ? b.originalPrice * (1 - b.discount / 100) : b.originalPrice;

          switch (sort) {
            case "price_asc":
              return priceA - priceB;
            case "price_desc":
              return priceB - priceA;
            case "rating":
              return (b.rating || 0) - (a.rating || 0);
            case "sold":
              return (b.sold || 0) - (a.sold || 0);
            case "recent":
            default:
              return b.id - a.id;
          }
        });

        // Apply pagination
        const startIndex = (page - 1) * perPage;
        const paginatedProducts = filteredProducts.slice(startIndex, startIndex + perPage);
        
        setItems(paginatedProducts);
        setTotal(filteredProducts.length);
      } catch (error) {
        console.error("Error fetching data:", error);
        setItems([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [q, category, brand, priceMin, priceMax, sort, page, perPage]);

  // ---- helpers to push query ----
  const push = (patch: Record<string, string | number | null | undefined>) => {
    const next = new URLSearchParams(qs.toString());
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null || v === undefined || v === "" || v === "all") next.delete(k);
      else next.set(k, String(v));
    });
    // reset page khi đổi filter
    if (patch.category || patch.brand || patch.price_min || patch.price_max || patch.sort || patch.q) {
      next.set("page", "1");
    }
    router.push(`/san-pham?${next.toString()}`);
  };

  const toggleCategory = (id: number) => {
    const ids = (category ? category.split(",").map((x) => +x) : []);
    const idx = ids.indexOf(id);
    if (idx === -1) ids.push(id); else ids.splice(idx, 1);
    push({ category: ids.length ? ids.join(",") : null });
  };

  const toggleBrand = (id: number) => {
    const ids = (brand ? brand.split(",").map((x) => +x) : []);
    const idx = ids.indexOf(id);
    if (idx === -1) ids.push(id); else ids.splice(idx, 1);
    push({ brand: ids.length ? ids.join(",") : null });
  };

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return "/assets/images/thumbs/product-img7.png";
    if (imagePath.startsWith('http')) return imagePath;
    return `${imagePath}`;
  };

  const calculateCurrentPrice = (product: Product) => {
    return product.discount > 0 
      ? product.originalPrice * (1 - product.discount / 100)
      : product.originalPrice;
  };

  if (loading) {
    return (
      <>
        <FullHeader showClassicTopBar={true} showTopNav={false} />
        <section className="py-32">
          <div className="container container-lg">
            <div className="d-flex justify-content-center">
              <p>Đang tải dữ liệu...</p>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <FullHeader showClassicTopBar={true} showTopNav={false} />

      <section className="py-32">
        <div className="container container-lg">
          {/* TOP BAR */}
          <div className="flex-wrap gap-16 mb-24 d-flex justify-content-between align-items-center">
            <form
              className="input-group max-w-418"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget as HTMLFormElement);
                push({ q: String(fd.get("q") || "") });
              }}
            >
              <input
                name="q"
                defaultValue={q}
                type="text"
                className="form-control common-input rounded-start-3"
                placeholder="Tìm sản phẩm..."
              />
              <button
                type="submit"
                className="px-24 text-2xl text-white border-0 input-group-text bg-main-two-600 rounded-end-3 hover-bg-main-two-700"
              >
                <i className="ph ph-magnifying-glass"></i>
              </button>
            </form>

            <div className="flex-wrap gap-12 d-flex align-items-center">
              <div className="text-gray-600 text-md">
                <span className="text-neutral-900 fw-semibold">{total}</span> sản phẩm
              </div>
              <select
                className="w-auto form-select"
                value={sort}
                onChange={(e) => push({ sort: e.target.value })}
              >
                <option value="recent">Mới nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
                <option value="rating">Đánh giá cao</option>
                <option value="sold">Bán chạy</option>
              </select>
            </div>
          </div>

          <div className="row">
            {/* SIDEBAR */}
            <div className="mb-24 col-xl-3 col-lg-4">
              <div className="p-16 bg-white border rounded-12">
                <h6 className="mb-12">Danh mục</h6>
                <div className="gap-8 d-flex flex-column">
                  {categories.map((c) => {
                    const active = (category || "").split(",").map((x) => +x).includes(c.id);
                    return (
                      <label key={c.id} className="gap-8 d-flex align-items-center">
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() => toggleCategory(c.id)}
                        />
                        <span>{c.ten}</span>
                        {c.tong_sanpham != null ? (
                          <span className="text-gray-600 ms-auto">{c.tong_sanpham}</span>
                        ) : null}
                      </label>
                    );
                  })}
                </div>

                <hr className="my-16" />

                <h6 className="mb-12">Thương hiệu</h6>
                <div className="gap-8 d-flex flex-column">
                  {brands.map((b) => {
                    const active = (brand || "").split(",").map((x) => +x).includes(b.id);
                    return (
                      <label key={b.id} className="gap-8 d-flex align-items-center">
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() => toggleBrand(b.id)}
                        />
                        <span>{b.ten}</span>
                      </label>
                    );
                  })}
                </div>

                <hr className="my-16" />

                <h6 className="mb-12">Khoảng giá</h6>
                <div className="gap-8 d-flex flex-column">
                  {priceRanges.map((p) => {
                    const selected = 
                      (priceMin ? Number(priceMin) : NaN) === p.min && 
                      (priceMax ? Number(priceMax) : NaN) === p.max;
                    return (
                      <label key={p.value} className="gap-8 d-flex align-items-center">
                        <input
                          type="radio"
                          name="pr"
                          checked={selected}
                          onChange={() => push({
                            price_min: p.min,
                            price_max: p.max === null ? '' : p.max
                          })}
                        />
                        <span>{p.label}</span>
                      </label>
                    );
                  })}
                  {/* Clear price */}
                  <button
                    className="mt-6 btn btn-sm btn-light"
                    onClick={() => push({ price_min: null, price_max: null })}
                  >
                    Xóa lọc giá
                  </button>
                </div>
              </div>
            </div>

            {/* GRID */}
            <div className="col-xl-9 col-lg-8">
              {items.length === 0 ? (
                <div className="p-24 bg-white border rounded-12">
                  Không có sản phẩm phù hợp.
                </div>
              ) : (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 24 }}>
                    {items.map((p) => {
                      const currentPrice = calculateCurrentPrice(p);
                      const imageUrl = getImageUrl(p.image);
                      
                      return (
                        <div
                          key={p.id}
                          className="overflow-hidden bg-white border rounded-12 hover-border-main-two-600 transition-2"
                        >
                          <div className="position-relative" style={{ height: 200 }}>
                            {imageUrl ? (
                              <Image
                                src={imageUrl}
                                alt={p.name}
                                fill
                                sizes="(max-width: 1200px) 33vw, 300px"
                                style={{ objectFit: "cover" }}
                              />
                            ) : (
                              <div className="bg-gray-100 w-100 h-100 d-flex align-items-center justify-content-center">
                                <span className="text-gray-400">No Image</span>
                              </div>
                            )}
                            {p.discount > 0 && (
                              <span className="position-absolute top-0 end-0 m-2 badge bg-danger-subtle text-danger">
                                -{p.discount}%
                              </span>
                            )}
                          </div>

                          <div className="p-16">
                            <div className="mb-8 text-md fw-semibold line-clamp-2">{p.name}</div>

                            <div className="gap-8 mb-8 d-flex align-items-center">
                              <div className="d-flex">
                                {getStarRating(p.rating)}
                              </div>
                              <span className="text-xs text-gray-600">({p.sold})</span>
                            </div>

                            <div className="gap-8 d-flex align-items-baseline">
                              <div className="text-main-two-600 fw-semibold">
                                {numberWithDots(currentPrice)}₫
                              </div>
                              {p.discount > 0 && (
                                <del className="text-sm text-gray-600">
                                  {numberWithDots(p.originalPrice)}₫
                                </del>
                              )}
                            </div>

                            <div className="gap-4 mb-8 d-flex align-items-center">
                              <span className="text-xs text-gray-500">{p.brand}</span>
                            </div>

                            <div className="gap-8 mt-12 d-flex">
                              <Link
                                href={`/san-pham/${p.slug}`}
                                className="text-white btn btn-sm bg-neutral-600 hover-bg-neutral-700 w-100"
                              >
                                Xem chi tiết
                              </Link>

                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  fetch(`/api/cart/add`, {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      product_id: p.id,
                                      qty: 1,
                                    }),
                                  }).catch(() => {});
                                }}
                              >
                                Thêm vào giỏ
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  <div className="mt-24 d-flex justify-content-center">
                    <nav>
                      <ul className="gap-8 pagination">
                        <li className={`page-item ${page <= 1 ? "disabled" : ""}`}>
                          <button
                            className="page-link"
                            onClick={() => push({ page: Math.max(1, page - 1) })}
                            disabled={page <= 1}
                          >
                            <i className="ph ph-caret-left" />
                          </button>
                        </li>
                        <li className="page-item">
                          <span className="page-link">{page}</span>
                        </li>
                        <li className={`page-item ${items.length < perPage ? "disabled" : ""}`}>
                          <button
                            className="page-link"
                            onClick={() => push({ page: page + 1 })}
                            disabled={items.length < perPage}
                          >
                            <i className="ph ph-caret-right" />
                          </button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}