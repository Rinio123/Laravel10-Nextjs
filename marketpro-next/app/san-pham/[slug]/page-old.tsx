"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import FullHeader from "@/components/FullHeader";
import FullFooter from "@/components/FullFooter";

export default function SanPhamDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const API_HOST = process.env.NEXT_PUBLIC_TEMP_HOST_API;
  const EndPoint = `/api/sanphams-all/`;

  useEffect(() => {
    if (!slug) return;
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_HOST}${EndPoint}${slug}`);
        const json = await res.json();
        setProduct(json.data);
      } catch (err) {
        console.error("Lỗi fetch API:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  if (loading) return <div className="text-center py-20">Đang tải dữ liệu...</div>;
  if (!product) return <div className="text-center py-20 text-red-500">Không tìm thấy sản phẩm</div>;

  const {
    ten,
    rating,
    sold,
    luotxem,
    mota,
    anh_san_pham,
    bienthe_khichon_loaibienthe_themvaogio,
    sanpham_tuongtu,
  } = product;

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
              <li className="text-sm text-main-600">{ten}</li>
            </ul>
          </div>
        </div>
      </div>

      <section className="py-40 product-details">
        <div className="container">
          <div className="row gy-4">
            <div className="col-xl-6">
              <div className="border border-gray-100 product-details__thumb-slider rounded-16">
                {anh_san_pham?.map((img: any, i: number) => (
                  <div key={i} className="product-details__thumb flex-center h-100">
                    <img
                      src={`${API_HOST}/storage/${img.hinhanh}`}
                      alt={ten}
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="col-xl-6">
              <div className="product-details__content">
                <h4 className="mb-12">{ten}</h4>

                <div className="flex-wrap gap-12 mb-16 flex-align">
                  <div className="gap-8 flex-align text-warning-600">
                    {Array.from({ length: 5 }).map((_, k) => (
                      <i
                        key={k}
                        className={`ph-fill ph-star ${k < (rating?.average || 0) ? "text-yellow-500" : "text-gray-400"}`}
                      />
                    ))}
                  </div>
                  <span className="text-sm fw-medium text-neutral-600 ms-8">
                    {rating?.average || 0} sao ({rating?.count || 0} đánh giá)
                  </span>
                </div>

                <p className="text-gray-700 mb-3">Đã bán: {sold?.total_sold || 0}</p>
                <p className="text-gray-700 mb-3">Lượt xem: {luotxem}</p>

                <div className="mt-20">
                  <h6 className="mb-16">Chọn loại</h6>
                  <div className="flex-wrap gap-8 flex-align">
                    {bienthe_khichon_loaibienthe_themvaogio?.map((bt: any) => (
                      <button
                        key={bt.id_bienthe}
                        className="px-12 py-8 text-sm text-gray-900 border border-gray-200 rounded-8 hover-border-main-600 hover-text-main-600"
                      >
                        {bt.giahientai.toLocaleString()} đ
                      </button>
                    ))}
                  </div>
                </div>

                <div className="my-24">
                  <h5 className="text-main-600">
                    {(bienthe_khichon_loaibienthe_themvaogio?.[0]?.giahientai || 0).toLocaleString()} đ
                  </h5>
                </div>

                <a
                  href="#"
                  className="gap-8 py-16 mt-16 btn btn-black flex-center rounded-8"
                >
                  <i className="text-lg ph ph-whatsapp-logo" /> Liên hệ với cửa hàng
                </a>
              </div>
            </div>
          </div>

          <div className="pt-60">
            <div className="border product-dContent rounded-24 p-4">
              <h6 className="mb-24">Mô tả sản phẩm</h6>
              <p className="text-gray-700 whitespace-pre-line">{mota}</p>
            </div>
          </div>

          <div className="pt-80">
            <h5 className="mb-4">Sản phẩm tương tự</h5>
            <div className="row">
              {sanpham_tuongtu?.map((sp: any) => (
                <div key={sp.id} className="col-md-3 mb-4">
                  <Link href={`/sanpham/${sp.slug}`} className="block border rounded-8 p-3 hover-shadow">
                    <img
                      src={`${API_HOST}/storage/${sp.hinh_anh}`}
                      alt={sp.ten}
                      className="rounded-8 mb-2 w-100 h-200 object-cover"
                    />
                    <h6 className="text-sm">{sp.ten}</h6>
                    <p className="text-main-600 fw-medium">
                      {sp.gia?.current?.toLocaleString()} đ
                    </p>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FullFooter />
    </>
  );
}
