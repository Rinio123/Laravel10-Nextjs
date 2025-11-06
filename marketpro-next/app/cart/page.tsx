"use client";
import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import FullHeader from "@/components/FullHeader";
import BenefitsStrip from "@/components/BenefitsStrip";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

// ---- Types (loại bỏ any)
type Gia = { current?: number; before_discount?: number };
type Product = {
  id?: string | number;
  ten?: string;
  category?: string;
  mediaurl?: string;
  gia?: Gia;
  ratingAverage?: number;
  ratingCount?: number;
};
type CartItem = {
  id_bienthesp: string | number;
  product?: Product;
  quantity: number;
};

export default function Page() {
  const { user: authUser } = useAuth();
  const { items, loading, updateQuantity, removeItem } = useCart() as {
    items: CartItem[];
    loading: boolean;
    updateQuantity: (id: CartItem["id_bienthesp"], q: number) => void;
    removeItem: (id: CartItem["id_bienthesp"]) => void;
  };

  // Tính tiền giống layout mẫu
  const money = useMemo(() => {
    let subtotal = 0;
    let discount = 0;
    for (const it of items) {
      const p = it.product ?? {};
      const price = Number(p.gia?.current ?? 0);
      const origin = Number(p.gia?.before_discount ?? 0);
      subtotal += price * (it.quantity || 0);
      if (origin > price) discount += (origin - price) * (it.quantity || 0);
    }
    return { subtotal, discount, total: Math.max(0, subtotal) };
  }, [items]);

  return (
    <>
      {/* ẨN thanh All Categories riêng của header bằng prop,showTopNav = false thì thanh đỏ sẽ xuất hiện*/}
      <FullHeader showClassicTopBar={true} showTopNav={false}/>
      {/* <FullHeader  showCategoriesBar={false} /> */}

      {/* ===== Cart Section (dùng đúng class có sẵn trong cart.html) ===== */}
      <section className="py-40 cart">
        <div className="container">
          {/* Header nhỏ */}
          <div className="mb-20">
            <h5 className="mb-0 fw-bold" style={{ fontSize: "1.25rem" }}>Giỏ hàng của bạn</h5>
            <p className="text-neutral-500">
              {/* {authUser?.name ? `@${authUser.name}` : "Bạn đang có"} — {items.length} sản phẩm */}
            </p>
          </div>

          {items.length === 0 ? (
            <div className="p-24 text-center border border-gray-100 rounded-8">
              Giỏ hàng trống. <Link href="/" className="text-main-600">Tiếp tục mua sắm</Link>
            </div>
          ) : (
            <div className="row gy-4">
              {/* LEFT: Bảng sản phẩm */}
              <div className="col-xl-9 col-lg-8">
                <div className="px-20 pt-20 border border-gray-100 cart-table rounded-8">
                  <div className="overflow-x-auto scroll-sm scroll-sm-horizontal">
                    <table className="table style-three">
                      <thead>
                        <tr>
                          <th className="mb-0 text-lg h6 fw-bold pe-10">Hành động</th>
                          <th className="mb-0 text-lg h6 fw-bold">Sản phẩm</th>
                          <th className="mb-0 text-lg h6 fw-bold">Giá</th>
                          <th className="mb-0 text-lg h6 fw-bold">Số lượng</th>
                          <th className="mb-0 text-lg h6 fw-bold ps-10">Thành tiền</th>
                        </tr>
                      </thead>

                      <tbody>
                        {items.map((row) => {
                          const p = row.product ?? {} as Product;
                          const img = p.mediaurl || "/assets/images/thumbs/placeholder.png";
                          const title = p.ten || "Sản phẩm";
                          const category = p.category || "Camera";
                          const price = Number(p.gia?.current ?? 0);
                          const origin = Number(p.gia?.before_discount ?? 0);
                          const qty = Number(row.quantity || 0);
                          const lineTotal = price * qty;

                          return (
                            <tr key={row.id_bienthesp}>
                              {/* Hành động */}
                              <td className="px-5 py-15">
                                <button
                                  type="button"
                                  className="gap-8 flex-align hover-text-danger-600"
                                  onClick={() => removeItem(row.id_bienthesp)}
                                  disabled={loading}
                                  title="Xóa"
                                >
                                  <i className="text-2xl ph ph-trash d-flex"></i>
                                  Xóa
                                </button>
                              </td>

                              {/* Sản phẩm */}
                              <td className="px-5 py-15">
                                <div className="gap-24 d-flex align-items-center">
                                  <Link
                                    href={`/products/${String(p.id ?? row.id_bienthesp)}`}
                                    className="border border-gray-100 table-product__thumb rounded-8 flex-center"
                                  >
                                    <Image src={img} alt={title} width={96} height={96} />
                                  </Link>

                                  <div className="table-product__content text-start">
                                    <h6 className="mb-8 text-lg title fw-semibold">
                                      <Link
                                        href={`/products/${String(p.id ?? row.id_bienthesp)}`}
                                        className="link text-line-2"
                                      >
                                        {title}
                                      </Link>
                                    </h6>

                                    <div className="gap-16 mb-16 flex-align">
                                      <div className="gap-6 flex-align">
                                        <span className="text-md fw-medium text-warning-600 d-flex">
                                          <i className="ph-fill ph-star"></i>
                                        </span>
                                        <span className="text-gray-900 text-md fw-semibold">
                                          {Number(p.ratingAverage ?? 4.8).toFixed(1)}
                                        </span>
                                      </div>
                                      <span className="text-sm text-gray-200 fw-medium">|</span>
                                      <span className="text-sm text-neutral-600">
                                        {Number(p.ratingCount ?? 128)} đánh giá
                                      </span>
                                    </div>

                                    <div className="gap-16 flex-align">
                                      <Link
                                        href="/cart"
                                        className="gap-8 px-8 text-sm product-card__cart btn bg-gray-50 text-heading hover-bg-main-600 hover-text-white py-7 rounded-8 flex-center fw-medium"
                                      >
                                        {category}
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* Giá */}
                              <td className="px-5 py-15">
                                <span className="mb-0 text-lg h6 fw-medium">
                                  {price.toLocaleString("vi-VN")} đ
                                  {origin > price && (
                                    <h6 className="mb-0 text-sm text-gray-400 fw-medium text-decoration-line-through">
                                      {origin.toLocaleString("vi-VN")} đ
                                    </h6>
                                  )}
                                </span>
                              </td>

                              {/* Số lượng */}
                              <td className="px-5 py-15">
                                <div className="overflow-hidden d-flex rounded-4">
                                  <button
                                    type="button"
                                    className="flex-shrink-0 w-48 h-48 border border-gray-100 quantity__minus border-end text-neutral-600 flex-center hover-bg-main-600 hover-text-white"
                                    onClick={() => updateQuantity(row.id_bienthesp, Math.max(1, qty - 1))}
                                    disabled={loading || qty <= 1}
                                  >
                                    <i className="ph ph-minus"></i>
                                  </button>

                                  <input
                                    type="number"
                                    readOnly
                                    value={qty}
                                    min={1}
                                    className="w-32 px-4 text-center border border-gray-100 quantity__input flex-grow-1 border-start-0 border-end-0"
                                  />

                                  <button
                                    type="button"
                                    className="flex-shrink-0 w-48 h-48 border border-gray-100 quantity__plus border-end text-neutral-600 flex-center hover-bg-main-600 hover-text-white"
                                    onClick={() => updateQuantity(row.id_bienthesp, qty + 1)}
                                    disabled={loading}
                                  >
                                    <i className="ph ph-plus"></i>
                                  </button>
                                </div>
                              </td>

                              {/* Thành tiền */}
                              <td className="px-5 py-15">
                                <span className="mb-0 text-lg h6 fw-semibold text-main-600">
                                  {lineTotal.toLocaleString("vi-VN")} đ
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* RIGHT: Sidebar tổng tiền */}
              <div className="col-xl-3 col-lg-4">
                <div className="px-24 py-20 border border-gray-100 cart-sidebar rounded-8">
                  <h6 className="mb-32 text-xl">Thông tin giỏ hàng</h6>

                  <div className="p-24 bg-color-three rounded-8">
                    <div className="gap-8 mb-32 flex-between">
                      <span className="text-gray-900 font-heading-two">Tạm tính:</span>
                      <span className="text-gray-900 fw-semibold">
                        {money.subtotal.toLocaleString("vi-VN")} đ
                      </span>
                    </div>

                    <div className="gap-8 mb-32 flex-between">
                      <span className="text-gray-900 font-heading-two">Giảm giá:</span>
                      <span className="text-gray-900 fw-semibold">
                        {money.discount > 0 ? `- ${money.discount.toLocaleString("vi-VN")} đ` : "0 đ"}
                      </span>
                    </div>

                    <div className="gap-8 flex-between">
                      <span className="text-lg text-gray-900 fw-semibold">Tổng:</span>
                      <span className="text-lg text-gray-900 fw-semibold">
                        {money.total.toLocaleString("vi-VN")} đ
                      </span>
                    </div>
                  </div>

                  <Link href="/checkout" className="mt-24 btn btn-main w-100 py-18 rounded-8">
                    Tiến hành thanh toán
                  </Link>
                </div>

                <Link href="/" className="mt-16 text-center d-block text-main-600">
                  ← Tiếp tục mua sắm
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <BenefitsStrip />
    </>
  );
}
