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

// Kiểu dữ liệu cho API response
type LoginResponse = {
  success: boolean;
  token?: string;
  message: string;
};

type RegisterResponse = {
  success: boolean;
  token?: string;
  message: string;
};

type ProfileResponse = {
  success: boolean;
  user?: {
    id: number;
    username: string;
    name: string;
    email?: string;
    phone?: string;
    gender?: string;
    birthday?: string;
    avatar?: string;
    role: string;
    status: string;
  };
};

export default function Page() {
  const router = useRouter();
  const search = useSearchParams();
  const { login, register, logout, user, isLoggedIn } = useAuth();

  // Chuẩn hoá host để cookie không rớt (localhost ↔ 127.0.0.1)
  const API = useMemo(() => {
    const raw = process.env.NEXT_PUBLIC_TEMP_HOST_API;
    // const raw = process.env.NEXT_PUBLIC_TEMP_HOST_API || "http://localhost:4000";
    try {
      if (typeof window === "undefined") return raw;
      const u = new URL(raw);
      const host = window.location.hostname;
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

  // Các state "value" không dùng trong UI → chỉ giữ setter để tránh cảnh báo unused
  const [, setWishlist] = useState<WishlistRow[]>([]);
  const [, setCart] = useState<CartRow[]>([]);
  const [, setOrders] = useState<Order[]>([]);

  const [profile, setProfile] = useState<ProfileResponse['user'] | null>(null);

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

  // Tải dữ liệu theo tab (cập nhật endpoint theo routes mới)
  useEffect(() => {
    if (!isLoggedIn) return;
    (async () => {
      try {
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        if (tab === "wishlist") {
          const res = await fetch(`${API}/api/toi/yeuthichs`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await res.json();
          setWishlist(Array.isArray(data) ? (data as WishlistRow[]) : (data?.data ?? []));
        } else if (tab === "cart") {
          const res = await fetch(`${API}/api/toi/giohang`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const j = await res.json();
          setCart((j?.data as CartRow[]) ?? []);
        } else if (tab === "orders") {
          const res = await fetch(`${API}/api/toi/donhangs`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const j = await res.json();
          setOrders((j?.data as Order[]) ?? []);
        } else if (tab === "profile") {
          // Endpoint mới cho profile
          const res = await fetch(`${API}/api/auth/thong-tin-nguoi-dung`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const j: ProfileResponse = await res.json();
          if (j.success && j.user) {
            setProfile(j.user);
          }
        }
      } catch {
        // ignore
      }
    })();
  }, [tab, isLoggedIn, API]);

  const handleSaveProfile: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    const form = new FormData(e.currentTarget);
    const body = {
      name: String(form.get("name") || ""),
      gender: String(form.get("gender") || "unknown"),
      birthday: String(form.get("birthday") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
    };
    
    try {
      const res = await fetch(`${API}/api/auth/cap-nhat-ho-so`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body),
      });
      
      if (!res.ok) throw new Error("Cập nhật thất bại");
      
      const j = await res.json();
      if (j.success) {
        setProfile(prev => prev ? { ...prev, ...body } : null);
        setNotice({ type: "success", msg: "Đã lưu thông tin cá nhân" });
      } else {
        throw new Error(j.message || "Cập nhật thất bại");
      }
    } catch (err: unknown) {
      setNotice({
        type: "error",
        msg: pickErrorMessage(err, "Không thể lưu thông tin cá nhân"),
      });
    }
  };

  // Đồng bộ wishlist khách sau khi đăng nhập (cập nhật endpoint)
  const syncGuestWishlist = async (token: string) => {
    try {
      const raw = localStorage.getItem("guest_wishlist") || "[]";
      const parsed = JSON.parse(raw);
      const ids: number[] = Array.isArray(parsed) ? parsed : [];
      if (!ids.length) return;
      
      await Promise.allSettled(
        ids.map((id) =>
          fetch(`${API}/api/toi/yeuthichs`, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json", 
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ product_id: id }),
          })
        )
      );
      
      // Xóa wishlist guest sau khi sync thành công
      localStorage.removeItem("guest_wishlist");
    } catch { }
  };

  const handleLogin: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const username = String(form.get("username") || "").trim();
    const password = String(form.get("password") || "").trim();
    
    setLoading(true);
    setNotice(null);
    
    try {
      // Gọi API login với username và password
      const res = await fetch(`${API}/api/auth/dang-nhap`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data: LoginResponse = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Đăng nhập thất bại");
      }

      if (!data.token) {
        throw new Error("Không nhận được token từ server");
      }

      // Lưu token vào localStorage
      localStorage.setItem('auth_token', data.token);

      // Gọi hàm login từ useAuth (nếu cần)
      if (login) {
        await login({ username, password });
      }

      // Đồng bộ wishlist
      await syncGuestWishlist(data.token);

      setNotice({ type: "success", msg: data.message });
      
      // Chuyển hướng sau 1 giây
      setTimeout(() => {
        router.replace("/");
      }, 1000);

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
      const token = localStorage.getItem('auth_token');
      if (!token) return;

      // Endpoint mới cho xóa wishlist - sử dụng PUT theo routes
      await fetch(`${API}/api/toi/yeuthichs/${productId}`, {
        method: "PUT",
        headers: { 'Authorization': `Bearer ${token}` }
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
    const username = String(form.get("username") || "").trim();
    const password = String(form.get("password") || "").trim();
    const password_confirmation = String(form.get("password_confirmation") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const gender = String(form.get("gender") || "unknown");
    const birthday = String(form.get("birthday") || "").trim();
    
    setLoading(true);
    setNotice(null);
    
    try {
      // Sử dụng endpoint đăng ký mới với username thay vì email
      const res = await fetch(`${API}/api/auth/dang-ky`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name, 
          username, 
          password, 
          password_confirmation 
          // Các trường khác có thể thêm nếu API hỗ trợ
        }),
      });

      const data: RegisterResponse = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Đăng ký thất bại");
      }

      if (data.token) {
        localStorage.setItem('auth_token', data.token);
      }

      // Sau khi đăng ký thành công, gọi hàm register từ useAuth (nếu cần)
      if (register) {
        await register({ name, username, password, phone, gender, birthday });
      }
      
      setNotice({
        type: "success",
        msg: data.message || "Đăng ký thành công. Vui lòng đăng nhập để tiếp tục.",
      });
      
      // Chuyển sang tab login sau 2 giây
      setTimeout(() => {
        setTab("login");
      }, 2000);

    } catch (err: unknown) {
      setNotice({
        type: "error",
        msg: pickErrorMessage(
          err,
          "Đăng ký thất bại. Tên đăng nhập có thể đã tồn tại."
        ),
      });
    } finally {
      setLoading(false);
    }
  };

  // Hàm xử lý đổi mật khẩu
  const handleChangePassword: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    
    const form = new FormData(e.currentTarget);
    const current_password = String(form.get("current_password") || "");
    const new_password = String(form.get("new_password") || "");
    const new_password_confirmation = String(form.get("new_password_confirmation") || "");

    setLoading(true);
    setNotice(null);

    try {
      const res = await fetch(`${API}/api/auth/doi-mat-khau`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          current_password,
          new_password,
          new_password_confirmation
        }),
      });

      if (!res.ok) throw new Error("Đổi mật khẩu thất bại");

      const data = await res.json();
      
      if (data.success) {
        setNotice({ type: "success", msg: "Đã đổi mật khẩu thành công" });
        // Reset form
        e.currentTarget.reset();
      } else {
        throw new Error(data.message || "Đổi mật khẩu thất bại");
      }
    } catch (err: unknown) {
      setNotice({
        type: "error",
        msg: pickErrorMessage(err, "Không thể đổi mật khẩu"),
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
                  <label className="text-sm text-gray-900 fw-medium">Tên đăng nhập *</label>
                  <input 
                    name="username" 
                    type="text" 
                    className="common-input" 
                    placeholder="Nhập tên đăng nhập" 
                    required 
                  />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Mật khẩu *</label>
                  <input 
                    name="password" 
                    type="password" 
                    className="common-input" 
                    placeholder="••••••••" 
                    required 
                  />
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
                  <input 
                    name="name" 
                    type="text" 
                    className="common-input" 
                    placeholder="Nguyễn Văn A" 
                    required 
                  />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Tên đăng nhập *</label>
                  <input 
                    name="username" 
                    type="text" 
                    className="common-input" 
                    placeholder="duy123" 
                    required 
                  />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Mật khẩu *</label>
                  <input 
                    name="password" 
                    type="password" 
                    className="common-input" 
                    placeholder="••••••••" 
                    required 
                  />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Xác nhận mật khẩu *</label>
                  <input 
                    name="password_confirmation" 
                    type="password" 
                    className="common-input" 
                    placeholder="••••••••" 
                    required 
                  />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Số điện thoại</label>
                  <input 
                    name="phone" 
                    type="tel" 
                    className="common-input" 
                    placeholder="098xxxxxxx" 
                  />
                </div>
                <div className="col-6">
                  <label className="text-sm text-gray-900 fw-medium">Giới tính</label>
                  <select name="gender" className="common-input">
                    <option value="unknown">Không xác định</option>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="text-sm text-gray-900 fw-medium">Ngày sinh</label>
                  <input type="date" name="birthday" className="common-input" />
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
        <div className="row gy-4">
          {/* Form thông tin cá nhân */}
          <div className="col-12">
            <h5 className="mb-3">Thông tin cá nhân</h5>
            <form onSubmit={handleSaveProfile}>
              <div className="row gy-3">
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Họ tên</label>
                  <input 
                    name="name" 
                    defaultValue={profile?.name || user?.name || ""} 
                    className="common-input" 
                  />
                </div>
                <div className="col-6">
                  <label className="text-sm text-gray-900 fw-medium">Giới tính</label>
                  <select 
                    name="gender" 
                    defaultValue={profile?.gender || "unknown"} 
                    className="common-input"
                  >
                    <option value="unknown">Không xác định</option>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="text-sm text-gray-900 fw-medium">Ngày sinh</label>
                  <input 
                    type="date" 
                    name="birthday" 
                    defaultValue={profile?.birthday || ""} 
                    className="common-input" 
                  />
                </div>
                <div className="col-6">
                  <label className="text-sm text-gray-900 fw-medium">Email</label>
                  <input 
                    type="email" 
                    name="email" 
                    defaultValue={profile?.email || ""} 
                    className="common-input" 
                  />
                </div>
                <div className="col-6">
                  <label className="text-sm text-gray-900 fw-medium">Số điện thoại</label>
                  <input 
                    name="phone" 
                    defaultValue={profile?.phone || ""} 
                    className="common-input" 
                  />
                </div>
                <div className="col-12">
                  <button disabled={loading} type="submit" className="btn btn-main-two">
                    {loading ? "Đang lưu..." : "Lưu thông tin"}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Form đổi mật khẩu */}
          <div className="col-12">
            <hr className="my-4" />
            <h5 className="mb-3">Đổi mật khẩu</h5>
            <form onSubmit={handleChangePassword}>
              <div className="row gy-3">
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Mật khẩu hiện tại</label>
                  <input 
                    name="current_password" 
                    type="password" 
                    className="common-input" 
                    placeholder="••••••••" 
                    required 
                  />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Mật khẩu mới</label>
                  <input 
                    name="new_password" 
                    type="password" 
                    className="common-input" 
                    placeholder="••••••••" 
                    required 
                  />
                </div>
                <div className="col-12">
                  <label className="text-sm text-gray-900 fw-medium">Xác nhận mật khẩu mới</label>
                  <input 
                    name="new_password_confirmation" 
                    type="password" 
                    className="common-input" 
                    placeholder="••••••••" 
                    required 
                  />
                </div>
                <div className="col-12">
                  <button disabled={loading} type="submit" className="btn btn-main-two">
                    {loading ? "Đang xử lý..." : "Đổi mật khẩu"}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {notice && (
            <div className="col-12">
              <div
                className={`alert ${notice.type === "success" ? "alert-success" : "alert-danger"} py-10 px-12`}
              >
                {notice.msg}
              </div>
            </div>
          )}
        </div>
      )}
    </AccountShell>
  );
}