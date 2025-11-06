"use client";

import React from "react";
import Link from "next/link";
import FullHeader from "@/components/FullHeader";

export type AccountShellProps = {
  title?: string;
  current?: "wishlist" | "cart" | "orders" | "profile";
  children: React.ReactNode;
};

export default function AccountShell({ title = "Tài khoản", current = "wishlist", children }: AccountShellProps) {
  const tabs: { key: AccountShellProps["current"]; label: string; href: string; icon: string }[] = [
    { key: "wishlist", label: "Yêu thích", href: "/wishlist", icon: "ph-bold ph-heart" },
    { key: "cart", label: "Giỏ hàng", href: "/cart", icon: "ph-bold ph-shopping-cart" },
    { key: "orders", label: "Đơn hàng của tôi", href: "/orders", icon: "ph-bold ph-notepad" },
    { key: "profile", label: "Thông tin cá nhân", href: "/account", icon: "ph-bold ph-user" },
  ];

  return (
    <>
    <FullHeader showTopNav={true} showCategoriesBar={false} />
    <section className="py-24">
      <div className="container container-lg">
        <div className="mb-16 d-flex align-items-center gap-8 text-sm text-gray-600">
          <Link href="/" className="link">Trang chủ</Link>
          <span>/</span>
          <span>{title}</span>
        </div>

        <div className="row g-16">
          <aside className="col-lg-3">
            <div className="p-12 border border-gray-100 rounded-12 bg-white">
              <div className="d-grid gap-8">
                {tabs.map(t => (
                  <Link
                    key={t.key}
                    href={t.href}
                    className={`btn w-100 d-flex align-items-center justify-content-between ${current===t.key?"bg-main-600 text-white":"bg-main-50 text-main-700"}`}
                    style={{ borderWidth: 1, borderStyle: "solid", borderColor: current===t.key?"var(--main-600)":"var(--main-200,#fecaca)" }}
                  >
                    <span><i className={t.icon}></i> <span className="ms-6">{t.label}</span></span>
                    {current===t.key && <i className="ph ph-caret-right" />}
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          <main className="col-lg-9">
            <div className="p-16 border border-gray-100 rounded-12 bg-white">
              {children}
            </div>
          </main>
        </div>
      </div>
    </section>
    </>
  );
}
