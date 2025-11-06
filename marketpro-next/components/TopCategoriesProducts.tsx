
import React, { useEffect, useState } from "react";
import { fetchHomeSelection, HomeCategoryWithProducts } from "../lib/api";
import Image from "next/image";

interface TopCategoriesProductsProps {
    selection?: string;
    perPage?: number;
}

const TopCategoriesProducts: React.FC<TopCategoriesProductsProps> = () => {
    const [categories, setCategories] = useState<HomeCategoryWithProducts[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState(0);

    useEffect(() => {
        setLoading(true);
        fetchHomeSelection()
            .then((res) => {
                const topCategories = res.data.top_categories;
                console.log("Categories from API:", topCategories.map((c: HomeCategoryWithProducts) => ({ id: c.id, ten: c.ten, count: c.sanpham.length })));

                // Map tên categories từ API sang tên mong muốn (nếu cần)
                // Thứ tự mong muốn: Bách hóa, Thực phẩm - đồ ăn, Thiết bị y tế, Làm đẹp, Thực phẩm chức năng
                const categoryOrderMap: { [key: string]: number } = {
                    "Bách hóa": 1,
                    "Thực phẩm - đồ ăn": 2,
                    "Thiết bị y tế": 3,
                    "Làm đẹp": 4,
                    "Chăm sóc cá nhân": 4, // Làm đẹp = Chăm sóc cá nhân
                    "Thực phẩm chức năng": 5,
                    "Sức khỏe": 5, // Thực phẩm chức năng = Sức khỏe (fallback)
                };

                const sortedCategories = topCategories.sort((a: HomeCategoryWithProducts, b: HomeCategoryWithProducts) => {
                    const orderA = categoryOrderMap[a.ten] || 999;
                    const orderB = categoryOrderMap[b.ten] || 999;
                    return orderA - orderB;
                });

                setCategories(sortedCategories);

                // Tự động chọn tab đầu tiên có sản phẩm
                const firstCategoryWithProducts = sortedCategories.findIndex((c: HomeCategoryWithProducts) => c.sanpham.length > 0);
                if (firstCategoryWithProducts !== -1) {
                    setActiveTab(firstCategoryWithProducts);
                }

                setError(null);
            })
            .catch((err) => {
                setError(err.message || "Lỗi tải dữ liệu");
            })
            .finally(() => setLoading(false));
    }, []); if (loading) return <div>Đang tải danh mục...</div>;
    if (error) return <div className="text-red-500">Lỗi: {error}</div>;

    return (
        <div className="border border-gray-100 p-24 rounded-8 top-categories-section">
            <div className="section-heading mb-24">
                <div className="flex-between flex-align flex-wrap gap-8">
                    <h6 className="mb-0">
                        <i className="ph-bold ph-squares-four text-main-600"></i> Danh mục hàng đầu
                    </h6>
                    <ul className="nav common-tab style-two nav-pills m-0" id="pills-tab" role="tablist">
                        {categories.map((cat, idx) => (
                            <li key={cat.id} className="nav-item" role="presentation">
                                <button
                                    className={`nav-link fw-medium text-sm hover-border-main-600${activeTab === idx ? " active" : ""}`}
                                    id={`tab-${cat.id}`}
                                    type="button"
                                    role="tab"
                                    aria-controls={`content-${cat.id}`}
                                    aria-selected={activeTab === idx}
                                    onClick={() => setActiveTab(idx)}
                                >
                                    {cat.ten}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="tab-content" id="pills-tabContent">
                {categories.map((cat, idx) => (
                    <div
                        key={cat.id}
                        className={`tab-pane fade${activeTab === idx ? " show active" : ""}`}
                        id={`content-${cat.id}`}
                        role="tabpanel"
                        aria-labelledby={`tab-${cat.id}`}
                        tabIndex={0}
                    >
                        <div className="row g-12">
                            {cat.sanpham.length === 0 ? (
                                <div className="text-gray-500">Chưa có sản phẩm</div>
                            ) : (
                                cat.sanpham.map((sp) => (
                                    <div key={sp.id} className="col-xxl-2 col-xl-3 col-lg-4 col-xs-6">
                                        <div className="product-card h-100 border border-gray-100 hover-border-main-600 rounded-6 position-relative transition-2">
                                            <a href={`/san-pham/${sp.slug}`} className="flex-center rounded-8 bg-gray-50 position-relative" style={{ minHeight: '250px' }}>
                                                <Image
                                                    src={
                                                        sp.hinh_anh
                                                            ? (sp.hinh_anh.startsWith('http')
                                                                ? sp.hinh_anh
                                                                : sp.hinh_anh.startsWith('/')
                                                                    ? sp.hinh_anh
                                                                    : `/${sp.hinh_anh}`)
                                                            : "/assets/images/thumbs/product-two-img1.png"
                                                    }
                                                    alt={sp.ten}
                                                    width={240}
                                                    height={240}
                                                    className="w-100 rounded-top-2"
                                                    style={{ objectFit: 'cover', maxHeight: '250px' }}
                                                />
                                            </a>
                                            <div className="product-card__content w-100 h-100 align-items-stretch flex-column justify-content-between d-flex mt-10 px-10 pb-8">
                                                <div>
                                                    <h6 className="title text-lg fw-semibold mt-2 mb-2">
                                                        <a href={`/san-pham/${sp.slug}`} className="link text-line-2" tabIndex={0}>{sp.ten}</a>
                                                    </h6>
                                                    <div className="flex-align justify-content-between mt-2">
                                                        <div className="flex-align gap-6">
                                                            <span className="text-xs fw-medium text-gray-500">Đánh giá</span>
                                                            <span className="text-xs fw-medium text-gray-500">{sp.rating.average || 0} <i className="ph-fill ph-star text-warning-600"></i></span>
                                                        </div>
                                                        <div className="flex-align gap-4">
                                                            <span className="text-xs fw-medium text-gray-500">{sp.rating.count || 0}</span>
                                                            <span className="text-xs fw-medium text-gray-500">Đánh giá</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="product-card__price mt-5">
                                                    {sp.gia.discount_percent > 0 ? (
                                                        <div className="flex-align gap-4 text-main-two-600">
                                                            <i className="ph-fill ph-seal-percent text-sm"></i> -{sp.gia.discount_percent}%
                                                            <span className="text-gray-400 text-sm fw-semibold text-decoration-line-through">
                                                                {sp.gia.before_discount.toLocaleString()} đ
                                                            </span>
                                                        </div>
                                                    ) : null}
                                                    <span className="text-heading text-lg fw-semibold">
                                                        {sp.gia.current.toLocaleString()} đ
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="mx-auto w-100 text-center">
                            <a href={`/san-pham?sortby=top-${cat.slug}`} className="btn border-main-600 text-main-600 hover-bg-main-600 hover-border-main-600 hover-text-white rounded-8 px-32 py-12 mt-40">
                                Xem thêm sản phẩm
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TopCategoriesProducts;
