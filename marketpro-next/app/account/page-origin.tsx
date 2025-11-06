"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import AccountShell from "@/components/AccountShell";

/** Helper: luôn trả về thông điệp lỗi đọc được mà không cần any */
const pickErrorMessage = (err: unknown, fallback: string): string => {
  if (err && typeof err === "object" && "message" in err) {
    const maybe = (err as { message?: unknown }).message;
    if (typeof maybe === "string") {
      const s = maybe.trim();
      if (s && s !== "{}" && s !== "[]") return s;
    }
  }
  return fallback;
};

/** Kiểu dữ liệu tối thiểu để tránh any nhưng không đổi API */
type OrderItem = { product_id?: number; quantity?: number };
type Order = {
  id: number;
  total: number;
  status: string;
  created_at: string;
  items: OrderItem[];
};

type WishlistRow = {
  product_id?: number;
  product?: { id?: number };
};

type CartRow = {
  id?: number; // row id
  id_bienthesp?: number;
  quantity?: number;
};

export default function Page() {
  const router = useRouter();
  const search = useSearchParams();
  const { login, register, logout, user, isLoggedIn } = useAuth();

  // Chuẩn hoá host để cookie không rớt (localhost ↔ 127.0.0.1)
  const API = useMemo(() => {
    // const raw = process.env.NEXT_PUBLIC_TEMP_HOST_API || "http://localhost:4000";
    const raw = process.env.NEXT_PUBLIC_SERVER_API || "http://localhost:4000";
    try {
      if (typeof window === "undefined") return raw;
      const u = new URL(raw);
      const host = window.location.hostname; // "localhost" hoặc "127.0.0.1"
      if (
        (u.hostname === "127.0.0.1" && host === "localhost") ||
        (u.hostname === "localhost" && host === "127.0.0.1")
      ) u.hostname = host;
      return u.origin;
    } catch { return raw; }
  }, []);

  const [tab, setTab] = useState<
    "login" | "register" | "wishlist" | "cart" | "orders" | "profile"
  >(() => (search?.get("tab") === "register" ? "register" : "login"));

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Các state “value” không dùng trong UI → chỉ giữ setter để tránh cảnh báo unused
  const [, setWishlist] = useState<WishlistRow[]>([]);
  const [, setCart] = useState<CartRow[]>([]);
  const [, setOrders] = useState<Order[]>([]);

  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    const cls = ["color-two", "font-exo", "header-style-two"];
    const html = document.documentElement;
    cls.forEach((c) => html.classList.add(c));
    return () => { cls.forEach((c) => html.classList.remove(c)); };
  }, []);

  // Khi đã đăng nhập, nếu đang ở tab login/register thì chuyển sang wishlist
  useEffect(() => {
    if (!isLoggedIn) return;
    if (tab === "login" || tab === "register") setTab("wishlist");
  }, [isLoggedIn, tab]);

  // Tải dữ liệu theo tab (giữ nguyên endpoint, chỉ đổi kiểu)
  useEffect(() => {
    if (!isLoggedIn) return;
    (async () => {
      try {
        if (tab === "wishlist") {
          const res = await fetch(`${API}/api/yeuthichs`, { credentials: "include" });
          const data = await res.json();
          setWishlist(Array.isArray(data) ? (data as WishlistRow[]) : (data?.data ?? []));
        } else if (tab === "cart") {
          const res = await fetch(`${API}/api/toi/giohang`, { credentials: "include" });
          const j = await res.json();
          setCart((j?.data as CartRow[]) ?? []);
        } else if (tab === "orders") {
          const res = await fetch(`${API}/api/toi/donhangs`, { credentials: "include" });
          const j = await res.json();
          setOrders((j?.data as Order[]) ?? []);
        } else if (tab === "profile") {
          const res = await fetch(`${API}/api/toi/hoso`, { credentials: "include" });
          const j = await res.json();
          setProfile((j?.data as Record<string, unknown>) ?? null);
        }
      } catch {
        // ignore
      }
    })();
  }, [tab, isLoggedIn, API]);

  const handleSaveProfile: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    const form = new FormData(e.currentTarget);
    const body = {
      name: String(form.get("name") || ""),
      gender: String(form.get("gender") || "unknown"),
      birthday: String(form.get("birthday") || ""),
      email: String(form.get("email") || ""),
      nationality: String(form.get("nationality") || "VN"),
      phone: String(form.get("phone") || ""),
    };
    try {
      const res = await fetch(`${API}/api/toi/hoso`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Cập nhật thất bại");
      const j = await res.json();
      setProfile((j?.data as Record<string, unknown>) ?? body);
      setNotice({ type: "success", msg: "Đã lưu thông tin cá nhân" });
    } catch (err: unknown) {
      setNotice({
        type: "error",
        msg: pickErrorMessage(err, "Không thể lưu thông tin cá nhân"),
      });
    }
  };

  // Đồng bộ wishlist khách sau khi đăng nhập (giữ nguyên API)
  const syncGuestWishlist = async () => {
    try {
      const raw = localStorage.getItem("guest_wishlist") || "[]";
      const parsed = JSON.parse(raw);
      const ids: number[] = Array.isArray(parsed) ? parsed : [];
      if (!ids.length) return;
      await Promise.allSettled(
        ids.map((id) =>
          fetch(`${API}/api/yeuthichs`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            credentials: "include",
            body: JSON.stringify({ product_id: id }),
          })
        )
      );
    } catch { }
  };

  const handleLogin: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const identifier = String(form.get("identifier") || "").trim();
    const password = String(form.get("password") || "").trim();
    setLoading(true);
    setNotice(null);
    try {
      await login({ identifier, password });

      // useCart hook sẽ tự động sync giỏ hàng khi isLoggedIn thay đổi
      // Không cần gọi syncGuestCart ở đây nữa
      await syncGuestWishlist();

      router.replace("/");
    } catch (err: unknown) {
      setNotice({
        type: "error",
        msg: pickErrorMessage(
          err,
          "Đăng nhập thất bại. Vui lòng kiểm tra thông tin và thử lại."
        ),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveWish = async (productId: number) => {
    try {
      await fetch(`${API}/api/yeuthichs/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });
      setWishlist((prev) =>
        prev.filter((w) => (w.product?.id ?? w.product_id) !== productId)
      );
    } catch { }
  };

  const handleRegister: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const gender = String(form.get("gender") || "unknown");
    const birthday = String(form.get("birthday") || "").trim();
    const nationality = String(form.get("nationality") || "VN").trim();
    setLoading(true);
    setNotice(null);
    try {
      await register({ name, email, password, phone, gender, birthday, nationality });
      setNotice({
        type: "success",
        msg: "Đăng ký thành công. Vui lòng đăng nhập để tiếp tục.",
      });
      if (typeof window !== "undefined") {
        window.location.replace("/account?tab=login");
      } else {
        setTab("login");
      }
    } catch (err: unknown) {
      setNotice({
        type: "error",
        msg: pickErrorMessage(
          err,
          "Đăng ký thất bại. Email hoặc SĐT có thể đã tồn tại."
        ),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AccountShell title="Tài khoản" current="profile">
      {!isLoggedIn ? (
        <>
          <div className="gap-16 mb-16 d-flex">
            <button
              className={`btn ${tab === "login" ? "btn-main-two" : "btn-outline-main-two"}`}
              onClick={() => setTab("login")}
            >
              Đăng nhập
            </button>
            <button
              className={`btn ${tab === "register" ? "btn-main-two" : "btn-outline-main-two"}`}
              onClick={() => setTab("register")}
            >
              Đăng ký
            </button>
          </div>

          {notice && (
            <div
              className={`alert ${notice.type === "success" ? "alert-success" : "alert-danger"} py-10 px-12 mb-16`}
            >
              {notice.msg}
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin}>
              <div className="row gy-4">
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Email hoặc SĐT *</label>
                  <input name="identifier" type="text" className="common-input" placeholder="you@example.com" required />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Mật khẩu</label>
                  <input name="password" type="password" className="common-input" placeholder="••••••••" required />
                </div>
                <div className="col-12">
                  <button disabled={loading} type="submit" className="btn btn-main-two">
                    {loading ? "Đang xử lý..." : "Đăng nhập"}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="row gy-4">
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Họ tên *</label>
                  <input name="name" type="text" className="common-input" placeholder="Nguyễn Văn A" required />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Email *</label>
                  <input name="email" type="email" className="common-input" placeholder="you@example.com" required />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Mật khẩu *</label>
                  <input name="password" type="password" className="common-input" placeholder="••••••••" required />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Số điện thoại</label>
                  <input name="phone" type="tel" className="common-input" placeholder="098xxxxxxx" />
                </div>
                <div className="col-6">
                  <label className="text-sm text-gray-900 fw-medium">Giới tính</label>
                  <select name="gender" className="common-input">
                    <option value="unknown">Không xác định</option>
                    <option value="male">Nam</option>
                    <option value="female">Nữ</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="text-sm text-gray-900 fw-medium">Ngày sinh</label>
                  <input type="date" name="birthday" className="common-input" />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Quốc tịch</label>
                  <input name="nationality" className="common-input" defaultValue="VN" />
                </div>
                <div className="col-12">
                  <button disabled={loading} type="submit" className="btn btn-main-two">
                    {loading ? "Đang xử lý..." : "Tạo tài khoản"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </>
      ) : (
        <form onSubmit={handleSaveProfile}>
          <div className="row gy-3">
            <div className="col-12">
              <label className="text-sm text-gray-900 fw-medium">Họ tên</label>
              <input name="name" defaultValue={(profile?.name as string) || (user?.name ?? "")} className="common-input" />
            </div>
            <div className="col-6">
              <label className="text-sm text-gray-900 fw-medium">Giới tính</label>
              <select name="gender" defaultValue={(profile?.gender as string) || "unknown"} className="common-input">
                <option value="unknown">Không xác định</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </div>
            <div className="col-6">
              <label className="text-sm text-gray-900 fw-medium">Ngày sinh</label>
              <input type="date" name="birthday" defaultValue={(profile?.birthday as string) || ""} className="common-input" />
            </div>
            <div className="col-6">
              <label className="text-sm text-gray-900 fw-medium">Email</label>
              <input type="email" name="email" defaultValue={(profile?.email as string) || (user?.email ?? "")} className="common-input" />
            </div>
            <div className="col-6">
              <label className="text-sm text-gray-900 fw-medium">Quốc tịch</label>
              <input name="nationality" defaultValue={(profile?.nationality as string) || "VN"} className="common-input" />
            </div>
            <div className="col-6">
              <label className="text-sm text-gray-900 fw-medium">Số điện thoại</label>
              <input name="phone" defaultValue={(profile?.phone as string) || ""} className="common-input" />
            </div>
            <div className="col-12">
              <button disabled={loading} type="submit" className="btn btn-main-two">
                {loading ? "Đang lưu..." : "Lưu thông tin"}
              </button>
            </div>
          </div>
        </form>
      )}
    </AccountShell>
  );
}
