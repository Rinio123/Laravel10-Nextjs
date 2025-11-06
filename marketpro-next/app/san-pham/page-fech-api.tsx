"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import FullHeader from "@/components/FullHeader";
import { ProductResponse } from "@/types/Product";
import { parseProducts } from "@/lib/parseProducts";

const API = "http://148.230.100.215"; // Đặt domain cố định ở đây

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

  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const page = Number(qs.get("page") || 1);
  const perPage = Number(qs.get("per_page") || 24);
  const sort = qs.get("sort") || "recent";
  const q = qs.get("q") || "";

  // 🟢 Fetch sản phẩm từ API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API}/api/sanphams-all`, {
          headers: { Accept: "application/json" },
        });
        const json: ProductResponse = await res.json();

        const parsed = parseProducts(json);
        setItems(parsed.simplified);
        setTotal(parsed.total);
      } catch (error) {
        console.error("Lỗi khi fetch API:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, perPage, sort, q]);

  if (loading) return <p>Đang tải dữ liệu...</p>;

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
                const keyword = String(fd.get("q") || "");
                const next = new URLSearchParams(qs.toString());
                if (keyword) next.set("q", keyword);
                else next.delete("q");
                router.push(`/san-pham?${next.toString()}`);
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
                onChange={(e) => {
                  const next = new URLSearchParams(qs.toString());
                  next.set("sort", e.target.value);
                  router.push(`/san-pham?${next.toString()}`);
                }}
              >
                <option value="recent">Mới nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
                <option value="rating">Đánh giá cao</option>
                <option value="sold">Bán chạy</option>
              </select>
            </div>
          </div>

          {/* GRID */}
          <div className="col-xl-12">
            {items.length === 0 ? (
              <div className="p-24 bg-white border rounded-12">Không có sản phẩm phù hợp.</div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                  gap: 24,
                }}
              >
                {items.map((p) => (
                  <div
                    key={p.id}
                    className="overflow-hidden bg-white border rounded-12 hover-border-main-two-600 transition-2"
                  >
                    <div className="position-relative" style={{ height: 200 }}>
                      {p.image ? (
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          sizes="(max-width: 1200px) 33vw, 300px"
                          style={{ objectFit: "cover" }}
                        />
                      ) : (
                        <div className="bg-gray-100 w-100 h-100" />
                      )}
                    </div>

                    <div className="p-16">
                      <div className="mb-8 text-md fw-semibold line-clamp-2">{p.name}</div>

                      <div className="gap-8 mb-8 d-flex align-items-center">
                        <div className="d-flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span
                              key={i}
                              className={`text-xs d-flex ${
                                i < Math.round(p.rating) ? "text-warning-600" : "text-gray-300"
                              }`}
                            >
                              <i className="ph-fill ph-star" />
                            </span>
                          ))}
                        </div>
                        <span className="text-xs text-gray-600">({p.sold})</span>
                      </div>

                      <div className="gap-8 d-flex align-items-baseline">
                        <div className="text-main-two-600 fw-semibold">
                          {numberWithDots(p.originalPrice)}₫
                        </div>
                        {p.discount ? (
                          <span className="badge bg-danger-subtle text-danger ms-auto">
                            -{p.discount}%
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
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
