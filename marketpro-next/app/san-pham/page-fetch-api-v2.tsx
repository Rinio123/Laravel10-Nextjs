"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import FullHeader from "@/components/FullHeader";

type PriceRange = { label: string; min: number; max: number | null; value: string };
type Category = { 
  id: number; 
  ten: string; 
  slug?: string; 
  logo?: string;
  parent: string;
  trangthai: string;
  tong_sanpham: number;
};
type Brand = { id: number; ten: string; slug: string };

type Sidebar = {
  danhmucs: Category[];
  price_ranges: PriceRange[];
  thuonghieus: Brand[];
};

type ProductCard = {
  id: number;
  ten: string;
  slug: string;
  hinh_anh: string;
  rating: { average: number; count: number };
  luotxem: number;
  sold: { total_sold: number; total_quantity: number };
  gia: { current: number; before_discount: number; discount_percent: number };
  trangthai: { active: string; in_stock: boolean };
};

type ApiResponse = {
  status: boolean;
  message: string;
  filters: Sidebar;
  data: ProductCard[];
};

const API = "http://148.230.100.215";

function numberWithDots(n: number) {
  try { 
    return new Intl.NumberFormat("vi-VN").format(n); 
  } catch { 
    return String(n); 
  }
}

export default function Page() {
  const router = useRouter();
  const qs = useSearchParams();

  // ---- state ----
  const [sidebar, setSidebar] = React.useState<Sidebar | null>(null);
  const [items, setItems] = React.useState<ProductCard[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);

  const page = Number(qs.get("page") || 1);
  const perPage = Number(qs.get("per_page") || 24);
  const category = qs.get("category") || "";
  const q = qs.get("q") || "";
  const sort = qs.get("sort") || "recent";
  const priceMin = qs.get("price_min") || "";
  const priceMax = qs.get("price_max") || "";

  // ---- fetch data from API ----
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API}/api/sanphams-all`, { 
          cache: "no-store" 
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result: ApiResponse = await response.json();
        
        if (result.status && result.filters) {
          setSidebar(result.filters);
        }
        
        if (result.status && result.data) {
          // Apply filters based on query parameters
          let filteredProducts = result.data;
          
          // Filter by search query
          if (q) {
            filteredProducts = filteredProducts.filter(product => 
              product.ten.toLowerCase().includes(q.toLowerCase())
            );
          }
          
          // Filter by category
          if (category) {
            const categoryIds = category.split(',').map(id => parseInt(id));
            // Note: API response doesn't show category relationship for products
            // You might need to adjust this based on your actual data structure
          }
          
          // Filter by price range
          if (priceMin || priceMax) {
            const min = priceMin ? Number(priceMin) : 0;
            const max = priceMax ? Number(priceMax) : Number.MAX_SAFE_INTEGER;
            
            filteredProducts = filteredProducts.filter(product => 
              product.gia.current >= min && product.gia.current <= max
            );
          }
          
          // Apply sorting
          filteredProducts = filteredProducts.sort((a, b) => {
            switch (sort) {
              case "price_asc":
                return a.gia.current - b.gia.current;
              case "price_desc":
                return b.gia.current - a.gia.current;
              case "rating":
                return (b.rating?.average || 0) - (a.rating?.average || 0);
              case "sold":
                return (b.sold?.total_sold || 0) - (a.sold?.total_sold || 0);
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
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setSidebar({ 
          danhmucs: [], 
          price_ranges: [], 
          thuonghieus: [] 
        });
        setItems([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [q, category, priceMin, priceMax, sort, page, perPage]);

  // ---- helpers to push query ----
  const push = (patch: Record<string, string | number | null | undefined>) => {
    const next = new URLSearchParams(qs.toString());
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null || v === undefined || v === "" || v === "all") next.delete(k);
      else next.set(k, String(v));
    });
    // reset page khi đổi filter
    if (patch.category || patch.price_min || patch.price_max || patch.sort || patch.q) {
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

  // Helper function to get full image URL
  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    return `${API}/storage/${imagePath}`;
  };

  // ---- UI ----
  if (loading) {
    return (
      <>
        <FullHeader showClassicTopBar={true} showTopNav={false}/>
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
      <FullHeader showClassicTopBar={true} showTopNav={false}/>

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
                  {sidebar?.danhmucs?.map((c) => {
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

                <h6 className="mb-12">Khoảng giá</h6>
                <div className="gap-8 d-flex flex-column">
                  {sidebar?.price_ranges?.map((p) => {
                    const selected = (priceMin ? Number(priceMin) : NaN) === p.min && 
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
                  {loading ? "Đang tải..." : "Không có sản phẩm phù hợp."}
                </div>
              ) : (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 24 }}>
                    {items.map((p) => {
                      const imageUrl = getImageUrl(p.hinh_anh);
                      return (
                        <div key={p.id} className="overflow-hidden bg-white border rounded-12 hover-border-main-two-600 transition-2">
                          <div className="position-relative" style={{ height: 200 }}>
                            {imageUrl ? (
                              <Image
                                src={imageUrl}
                                alt={p.ten}
                                fill
                                sizes="(max-width: 1200px) 33vw, 300px"
                                style={{ objectFit: "cover" }}
                              />
                            ) : (
                              <div className="bg-gray-100 w-100 h-100 d-flex align-items-center justify-content-center">
                                <span className="text-gray-400">No Image</span>
                              </div>
                            )}
                          </div>

                          <div className="p-16">
                            <div className="mb-8 text-md fw-semibold line-clamp-2">{p.ten}</div>

                            <div className="gap-8 mb-8 d-flex align-items-center">
                              <div className="d-flex">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <span 
                                    key={i} 
                                    className={`text-xs d-flex ${
                                      i < Math.round(p.rating?.average || 0) ? 'text-warning-600' : 'text-gray-300'
                                    }`}
                                  >
                                    <i className="ph-fill ph-star" />
                                  </span>
                                ))}
                              </div>
                              <span className="text-xs text-gray-600">({p.rating?.count || 0})</span>
                            </div>

                            <div className="gap-8 d-flex align-items-baseline">
                              <div className="text-main-two-600 fw-semibold">
                                {numberWithDots(p.gia.current)}₫
                              </div>
                              {p.gia.before_discount && p.gia.before_discount > p.gia.current ? (
                                <del className="text-sm text-gray-600">
                                  {numberWithDots(p.gia.before_discount)}₫
                                </del>
                              ) : null}
                              {p.gia.discount_percent > 0 ? (
                                <span className="badge bg-danger-subtle text-danger ms-auto">
                                  -{p.gia.discount_percent}%
                                </span>
                              ) : null}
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
                                  // Add to cart functionality
                                  fetch(`/api/cart/add`, {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ product_id: p.id, qty: 1 }),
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