"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import FullHeader from "@/components/FullHeader";
import FullFooter from "@/components/FullFooter";

type Variant = {
  id: number;
  id_variant_types: number;
  discount: number;
  originalPrice: number;
  sold: number;
};

type VariantType = {
  id: number;
  name: string;
};

type Review = {
  id: number;
  user: {
    id: number;
    name: string;
    avatar: string;
  };
  rating: number;
  comment: string;
};

type ProductDetail = {
  id: number;
  variants: Variant[];
  variantTypes: VariantType[];
  name: string;
  slug: string;
  sold: number;
  rating: number;
  brand: string;
  categories: string[];
  image: string;
  description: string;
  avg_rating: string;
  "1_star": number;
  "2_star": number;
  "3_star": number;
  "4_star": number;
  "5_star": number;
  reviews: Review[];
};

type SimilarProduct = {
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

type ApiResponse = {
  chitiet: ProductDetail;
  ds_sanpham_tuongtu: SimilarProduct[];
};

const API =  process.env.NEXT_PUBLIC_TEMP_HOST_API; 
const EndPoint =  "/api-san-pham/";
const Dirpart =  "/storage/";
// const API =  process.env.NEXT_PUBLIC_TEMP_HOST_API ?? "http://148.230.100.215"; 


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

function getRatingDistribution(product: ProductDetail) {
  const totalReviews = product["1_star"] + product["2_star"] + product["3_star"] + product["4_star"] + product["5_star"];
  if (totalReviews === 0) return [];

  return [
    { stars: 5, count: product["5_star"], percentage: (product["5_star"] / totalReviews) * 100 },
    { stars: 4, count: product["4_star"], percentage: (product["4_star"] / totalReviews) * 100 },
    { stars: 3, count: product["3_star"], percentage: (product["3_star"] / totalReviews) * 100 },
    { stars: 2, count: product["2_star"], percentage: (product["2_star"] / totalReviews) * 100 },
    { stars: 1, count: product["1_star"], percentage: (product["1_star"] / totalReviews) * 100 },
  ];
}

export default function Page() {
  const params = useParams();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [similarProducts, setSimilarProducts] = useState<SimilarProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProductDetail = async () => {
      try {
        setLoading(true);
        // Giả sử API endpoint là /api/sanpham/{slug} hoặc /api/sanpham/{id}
        // Bạn cần điều chỉnh endpoint này theo API thực tế
        const response = await fetch(`${API}${EndPoint}${params.slug}`, {
          cache: "no-store",
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result: ApiResponse = await response.json();
        
        setProduct(result.chitiet);
        setSimilarProducts(result.ds_sanpham_tuongtu);
        
        // Chọn variant đầu tiên làm mặc định
        if (result.chitiet.variants.length > 0) {
          setSelectedVariant(result.chitiet.variants[0]);
        }
      } catch (error) {
        console.error("Error fetching product detail:", error);
      } finally {
        setLoading(false);
      }
    };

    if (params.slug) {
      fetchProductDetail();
    }
  }, [params.slug]);

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return "/assets/images/thumbs/product-img7.png";
    if (imagePath.startsWith('http')) return imagePath;
    return `${imagePath}`;
  };

  const getVariantTypeName = (variantTypeId: number) => {
    const variantType = product?.variantTypes.find(vt => vt.id === variantTypeId);
    return variantType?.name || "Loại";
  };

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1) {
      setQuantity(newQuantity);
    }
  };

  if (loading) {
    return (
      <>
        <FullHeader showTopNav={false} showCategoriesBar={false} showClassicTopBar={true} />
        <div className="d-flex justify-content-center py-80">
          <p>Đang tải thông tin sản phẩm...</p>
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <FullHeader showTopNav={false} showCategoriesBar={false} showClassicTopBar={true} />
        <div className="d-flex justify-content-center py-80">
          <p>Không tìm thấy sản phẩm.</p>
        </div>
      </>
    );
  }

  const currentPrice = selectedVariant ? selectedVariant.originalPrice : 0;
  const discount = selectedVariant ? selectedVariant.discount : 0;
  const originalPrice = discount > 0 ? currentPrice / (1 - discount / 100) : currentPrice;

  return (
    <>
      <FullHeader showTopNav={false} showCategoriesBar={false} showClassicTopBar={true} />

      <div className="pt-40 mb-0 breadcrumb bg-main-two-60">
        <div className="container">
          <div className="flex-wrap gap-16 breadcrumb-wrapper flex-between">
            <h6 className="mb-0">Thông tin sản phẩm</h6>
            <ul className="flex-wrap gap-8 flex-align">
              <li className="text-sm">
                <Link href="/" className="gap-8 text-gray-900 flex-align hover-text-main-600">
                  <i className="ph ph-house" /> Trang chủ
                </Link>
              </li>
              <li className="flex-align">
                <i className="ph ph-caret-right" />
              </li>
              <li className="text-sm">
                <Link href="/san-pham" className="text-gray-900 hover-text-main-600">
                  Sản phẩm
                </Link>
              </li>
              <li className="flex-align">
                <i className="ph ph-caret-right" />
              </li>
              <li className="text-sm text-main-600">{product.name}</li>
            </ul>
          </div>
        </div>
      </div>

      <section className="py-40 product-details">
        <div className="container">
          <div className="row gy-4">
            <div className="col-xl-9">
              <div className="row gy-4">
                <div className="col-xl-6">
                  <div className="product-details__left">
                    <div className="border border-gray-100 product-details__thumb-slider rounded-16">
                      <div className="product-details__thumb flex-center h-100">
                        <Image
                          src={getImageUrl(product.image)}
                          alt={product.name}
                          width={400}
                          height={400}
                          style={{ objectFit: "cover" }}
                          className="rounded-16"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-xl-6">
                  <div className="product-details__content">
                    <h5 className="mb-12">{product.name}</h5>

                    <div className="flex-wrap gap-12 mb-16 flex-align">
                      <div className="gap-8 flex-align">
                        <div className="gap-8 flex-align text-warning-600">
                          {getStarRating(product.rating)}
                        </div>
                        <span className="text-sm fw-medium text-neutral-600 ms-8">
                          {product.avg_rating} sao
                        </span>
                        <span className="text-sm text-gray-500 fw-medium">
                          ({product.reviews.length})
                        </span>
                      </div>

                      <span className="text-sm text-gray-500 fw-medium">|</span>
                      <span className="gap-4 text-gray-900 flex-align">
                        <i className="ph-bold ph-storefront" /> {product.brand}
                      </span>
                    </div>

                    <div className="flex-wrap gap-16 my-32 flex-align">
                      <div className="gap-8 flex-align">
                        {discount > 0 && (
                          <div className="gap-8 flex-align text-main-two-600">
                            <i className="text-xl ph-fill ph-seal-percent" /> -{discount}%
                          </div>
                        )}
                        <h6 className="mb-0">{numberWithDots(currentPrice)} đ</h6>
                      </div>
                      {discount > 0 && (
                        <div className="gap-8 flex-align">
                          <span className="text-gray-700">Giá gốc</span>
                          <h6 className="mb-0 text-xl text-gray-400 fw-medium text-decoration-line-through">
                            {numberWithDots(originalPrice)} đ
                          </h6>
                        </div>
                      )}
                    </div>

                    <div className="mb-16">
                      <span className="text-gray-700">Đã bán: {product.sold}</span>
                    </div>

                    <span className="pt-32 mt-32 text-gray-700 border-gray-100 border-top d-block" />

                    {product.variants.length > 0 && (
                      <div className="mt-10">
                        <h6 className="mb-16">Loại sản phẩm</h6>
                        <div className="flex-wrap gap-8 flex-align">
                          {product.variants.map((variant) => (
                            <button
                              key={variant.id}
                              className={`px-12 py-8 text-sm border cursor-pointer color-list__button rounded-8 ${
                                selectedVariant?.id === variant.id
                                  ? "border-main-600 text-main-600 bg-main-50"
                                  : "border-gray-200 text-gray-900 hover-border-main-600 hover-text-main-600"
                              }`}
                              onClick={() => setSelectedVariant(variant)}
                            >
                              {getVariantTypeName(variant.id_variant_types)} - {numberWithDots(variant.originalPrice)} đ
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <span className="mt-32 text-gray-700 border-gray-100 border-top d-block" />

                    <div className="mt-16">
                      <div className="flex-wrap gap-16 flex-align">
                        <div className="gap-8 flex-align">
                          <span className="text-gray-700">Số lượng:</span>
                          <div className="overflow-hidden d-flex rounded-4">
                            <button
                              type="button"
                              className="flex-shrink-0 w-48 h-48 quantity__minus text-neutral-600 bg-gray-50 flex-center hover-bg-main-600 hover-text-white"
                              onClick={() => handleQuantityChange(-1)}
                            >
                              <i className="ph ph-minus" />
                            </button>
                            <input
                              type="number"
                              className="w-32 px-16 text-center border border-gray-100 quantity__input flex-grow-1"
                              value={quantity}
                              min={1}
                              onChange={(e) => setQuantity(Number(e.target.value))}
                            />
                            <button
                              type="button"
                              className="flex-shrink-0 w-48 h-48 quantity__plus text-neutral-600 bg-gray-50 flex-center hover-bg-main-600 hover-text-white"
                              onClick={() => handleQuantityChange(1)}
                            >
                              <i className="ph ph-plus" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="gap-8 mt-24 d-flex">
                      <button
                        className="text-white btn btn-sm bg-neutral-600 hover-bg-neutral-700 w-100"
                        onClick={() => {
                          // Add to cart functionality
                          if (selectedVariant) {
                            fetch(`/api/cart/add`, {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                product_id: product.id,
                                variant_id: selectedVariant.id,
                                qty: quantity,
                              }),
                            }).catch(() => {});
                          }
                        }}
                      >
                        Thêm vào giỏ
                      </button>

                      <a
                        href="https://www.whatsapp.com"
                        className="gap-8 btn btn-black flex-center rounded-8 w-100"
                      >
                        <i className="text-lg ph ph-whatsapp-logo" /> Liên hệ
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-80">
                <div className="border product-dContent rounded-24">
                  <div className="flex-wrap gap-16 border-gray-100 product-dContent__header border-bottom flex-between">
                    <ul className="mb-3 nav common-tab nav-pills" role="tablist">
                      <li className="nav-item" role="presentation">
                        <button className="nav-link active" type="button" role="tab" aria-selected="true">
                          Mô tả sản phẩm
                        </button>
                      </li>
                      <li className="nav-item" role="presentation">
                        <button className="nav-link" type="button" role="tab" aria-selected="false">
                          Đánh giá
                        </button>
                      </li>
                    </ul>
                  </div>

                  <div className="product-dContent__box">
                    <div className="tab-content">
                      <div className="tab-pane fade show active">
                        <div className="mb-40">
                          <h6 className="mb-24">Mô tả về sản phẩm</h6>
                          <p>{product.description}</p>
                        </div>
                        <div className="mb-40">
                          <h6 className="mb-24">Thông tin sản phẩm</h6>
                          <ul className="mt-32">
                            <li className="text-gray-400 mb-14 flex-align gap-14">
                              <span className="w-20 h-20 text-xs bg-main-50 text-main-600 flex-center rounded-circle">
                                <i className="ph ph-check" />
                              </span>
                              <span className="text-heading fw-medium">Thương hiệu: {product.brand}</span>
                            </li>
                            <li className="text-gray-400 mb-14 flex-align gap-14">
                              <span className="w-20 h-20 text-xs bg-main-50 text-main-600 flex-center rounded-circle">
                                <i className="ph ph-check" />
                              </span>
                              <span className="text-heading fw-medium">
                                Danh mục: {product.categories?.join(", ") || "Chưa có danh mục"}
                              </span>
                            </li>
                            <li className="text-gray-400 mb-14 flex-align gap-14">
                              <span className="w-20 h-20 text-xs bg-main-50 text-main-600 flex-center rounded-circle">
                                <i className="ph ph-check" />
                              </span>
                              <span className="text-heading fw-medium">Đã bán: {product.sold}</span>
                            </li>
                          </ul>
                        </div>
                      </div>

                      <div className="tab-pane fade">
                        <div className="row g-4">
                          <div className="col-lg-6">
                            <h6 className="mb-24 title">Đánh giá về sản phẩm</h6>
                            {product.reviews.length > 0 ? (
                              product.reviews.map((review) => (
                                <div
                                  key={review.id}
                                  className="gap-24 border-gray-100 d-flex align-items-start pb-44 border-bottom mb-44"
                                >
                                  <img
                                    src={getImageUrl(review.user.avatar)}
                                    alt={review.user.name}
                                    className="flex-shrink-0 w-52 h-52 object-fit-cover rounded-circle"
                                  />
                                  <div className="flex-grow-1">
                                    <div className="gap-8 flex-between align-items-start">
                                      <div>
                                        <h6 className="mb-12 text-md">{review.user.name}</h6>
                                        <div className="gap-8 flex-align">
                                          {getStarRating(review.rating)}
                                        </div>
                                      </div>
                                    </div>
                                    <p className="mt-10 text-gray-700">{review.comment}</p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-gray-500">Chưa có đánh giá nào.</p>
                            )}
                          </div>
                          <div className="col-lg-6">
                            <div className="ms-xxl-5">
                              <h6 className="mb-24">Đánh giá từ khách hàng</h6>
                              <div className="flex-wrap d-flex gap-44">
                                <div className="flex-shrink-0 px-40 text-center border border-gray-100 rounded-8 py-52 flex-center flex-column">
                                  <h2 className="mb-6 text-main-600">{product.avg_rating}</h2>
                                  <div className="gap-8 flex-center">
                                    {getStarRating(Number(product.avg_rating))}
                                  </div>
                                  <span className="mt-16 text-gray-500">
                                    Điểm đánh giá trung bình
                                  </span>
                                </div>
                                <div className="px-24 py-40 border border-gray-100 rounded-8 flex-grow-1">
                                  {getRatingDistribution(product).map((rating) => (
                                    <div key={rating.stars} className="gap-8 mb-20 flex-align">
                                      <span className="flex-shrink-0 text-gray-900">
                                        {rating.stars}
                                      </span>
                                      <div
                                        className="h-8 bg-gray-100 progress w-100 rounded-pill"
                                        role="progressbar"
                                        aria-valuenow={rating.percentage}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                      >
                                        <div
                                          className="progress-bar bg-main-600 rounded-pill"
                                          style={{ width: `${rating.percentage}%` }}
                                        />
                                      </div>
                                      <span className="flex-shrink-0 text-gray-900">
                                        {rating.count}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-xl-3">
              <div className="px-32 py-40 border border-gray-100 product-details__sidebar rounded-16">
                <div className="mb-32">
                  <h6 className="mb-8 text-heading fw-semibold d-block">Thông tin đặt hàng</h6>
                  <div className="overflow-hidden d-flex rounded-4 mt-16">
                    <button
                      type="button"
                      className="flex-shrink-0 w-48 h-48 quantity__minus text-neutral-600 bg-gray-50 flex-center hover-bg-main-600 hover-text-white"
                      onClick={() => handleQuantityChange(-1)}
                    >
                      <i className="ph ph-minus" />
                    </button>
                    <input
                      type="number"
                      className="w-32 px-16 text-center border border-gray-100 quantity__input flex-grow-1"
                      value={quantity}
                      min={1}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                    />
                    <button
                      type="button"
                      className="flex-shrink-0 w-48 h-48 quantity__plus text-neutral-600 bg-gray-50 flex-center hover-bg-main-600 hover-text-white"
                      onClick={() => handleQuantityChange(1)}
                    >
                      <i className="ph ph-plus" />
                    </button>
                  </div>
                </div>

                <div className="mb-32">
                  <div className="flex-wrap gap-8 pb-16 mb-16 border-gray-100 flex-between border-bottom">
                    <span className="text-gray-500">Giá</span>
                    <h6 className="mb-0 text-lg">
                      {discount > 0 && (
                        <span className="mb-0 text-sm text-gray-400 fw-medium text-decoration-line-through">
                          {numberWithDots(originalPrice)} đ
                        </span>
                      )}{" "}
                      {numberWithDots(currentPrice)} đ
                    </h6>
                  </div>
                </div>

                <button
                  className="gap-8 py-16 mt-48 btn btn-main flex-center rounded-8 fw-normal w-100"
                  onClick={() => {
                    if (selectedVariant) {
                      fetch(`/api/cart/add`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          product_id: product.id,
                          variant_id: selectedVariant.id,
                          qty: quantity,
                        }),
                      }).catch(() => {});
                    }
                  }}
                >
                  <i className="text-lg ph ph-shopping-cart-simple" /> Thêm vào giỏ hàng
                </button>

                <div className="mt-32">
                  <div className="gap-24 px-16 py-8 mb-0 bg-main-50 rounded-8 flex-between">
                    <span className="flex-shrink-0 w-32 h-32 text-xl bg-white text-main-600 rounded-circle flex-center">
                      <i className="ph-fill ph-storefront" />
                    </span>
                    <span className="text-sm text-neutral-600">
                      Cửa hàng: <span className="fw-semibold">{product.brand}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {similarProducts.length > 0 && (
        <section className="new-arrival pb-80">
          <div className="container">
            <div className="section-heading">
              <div className="flex-wrap gap-8 flex-between">
                <h5 className="mb-0">Có thể bạn sẽ thích</h5>
                <div className="gap-16 flex-align">
                  <Link
                    href="/san-pham"
                    className="text-sm text-gray-700 fw-medium hover-text-main-600 hover-text-decoration-underline"
                  >
                    Xem đầy đủ
                  </Link>
                </div>
              </div>
            </div>

            <div className="gap-12 overflow-auto new-arrival__slider arrow-style-two d-flex">
              {similarProducts.map((p) => (
                <div key={p.id} style={{ minWidth: 220 }}>
                  <div className="p-8 border border-gray-100 product-card h-100 hover-border-main-600 rounded-16 position-relative transition-2">
                    {p.discount > 0 && (
                      <span className="px-8 py-4 text-sm text-white product-card__badge bg-danger-600">
                        -{p.discount}%
                      </span>
                    )}
                    <Link href={`/san-pham/${p.slug}`} className="overflow-hidden product-card__thumb flex-center">
                      <Image
                        src={getImageUrl(p.image)}
                        alt={p.name}
                        width={200}
                        height={200}
                        style={{ objectFit: "cover" }}
                      />
                    </Link>
                    <div className="product-card__content p-sm-2 w-100">
                      <h6 className="mt-12 mb-8 text-lg title fw-semibold">
                        <Link href={`/san-pham/${p.slug}`} className="link text-line-2">
                          {p.name}
                        </Link>
                      </h6>
                      <div className="gap-4 flex-align">
                        <span className="text-main-600 text-md d-flex">
                          <i className="ph-fill ph-storefront" />
                        </span>
                        <span className="text-xs text-gray-500">{p.brand}</span>
                      </div>
                      <div className="mt-12 product-card__content">
                        <div className="mb-8 product-card__price">
                          <span className="text-heading text-md fw-semibold">
                            {numberWithDots(p.originalPrice)} đ
                          </span>
                          {p.discount > 0 && (
                            <span className="text-gray-400 text-md fw-semibold text-decoration-line-through">
                              {numberWithDots(p.originalPrice / (1 - p.discount / 100))} đ
                            </span>
                          )}
                        </div>
                        <div className="gap-6 flex-align">
                          <span className="text-xs text-gray-600 fw-bold">{p.rating}</span>
                          <span className="text-15 fw-bold text-warning-600 d-flex">
                            <i className="ph-fill ph-star" />
                          </span>
                          <span className="text-xs text-gray-600 fw-bold">({p.sold})</span>
                        </div>
                        <Link
                          href={`/san-pham/${p.slug}`}
                          className="gap-8 px-24 mt-24 product-card__cart btn bg-main-50 text-main-600 hover-bg-main-600 hover-text-white py-11 rounded-pill flex-align w-100 justify-content-center"
                        >
                          Xem chi tiết <i className="ph ph-arrow-right" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <FullFooter />
    </>
  );
}