"use client";

import React from "react";
import AccountShell from "@/components/AccountShell";

// Types kept minimal and safe
type OrderItem = {
  id: number;
  name?: string;
  quantity?: number;
  price?: number; // single item price
  image?: string;
};

type Order = {
  id: number;
  code?: string;
  created_at?: string;
  status?: string;
  total?: number;
  items?: OrderItem[];
};

export default function OrdersPage() {
  const API = process.env.NEXT_PUBLIC_SERVER_API || "http://localhost:4000";
  const [loading, setLoading] = React.useState(true);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [expanded, setExpanded] = React.useState<Set<number>>(new Set());
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(5);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${API}/api/toi/donhangs`, { credentials: "include", headers: { Accept: "application/json" } });
        const j = await res.json();
        const list: unknown = j?.data || j;
        if (!alive) return;
        setOrders(Array.isArray(list) ? (list as Order[]) : []);
      } catch {
        if (alive) setOrders([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [API]);

  const formatVND = (n?: number) => (typeof n === "number" ? n.toLocaleString("vi-VN") + " đ" : "");
  const totalPages = Math.max(1, Math.ceil(orders.length / pageSize));
  const start = (page - 1) * pageSize;
  const current = orders.slice(start, start + pageSize);
  const toggle = (id: number) => setExpanded(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <AccountShell title="Đơn hàng của tôi" current="orders">
      {loading ? (
        <div>Đang tải đơn hàng…</div>
      ) : orders.length === 0 ? (
        <div>Chưa có đơn hàng nào.</div>
      ) : (
        <div className="vstack gap-16">
          {current.map((o) => (
            <div key={o.id} className="p-16 border border-gray-100 rounded-12 bg-white">
              <div className="d-flex flex-wrap justify-content-between gap-12">
                <div className="d-flex flex-column">
                  <div className="fw-semibold">Đơn #{o.code || o.id}</div>
                  <div className="text-sm text-gray-600">{o.created_at ? new Date(o.created_at).toLocaleString() : ""}</div>
                  <div className="mt-4 text-sm">
                    Trạng thái: <span className="fw-semibold">{o.status || "Unknown"}</span>
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-sm text-gray-600">Tổng tiền</div>
                  <div className="fw-bold">{formatVND(o.total)}</div>
                </div>
              </div>
              <div className="mt-12 d-flex justify-content-end">
                <button type="button" className="btn btn-outline-main-two" onClick={() => toggle(o.id)}>
                  {expanded.has(o.id) ? "Thu gọn" : "Xem chi tiết"}
                </button>
              </div>

              {expanded.has(o.id) && Array.isArray(o.items) && o.items.length > 0 && (
                <div className="mt-12">
                  <div className="border-top pt-12">
                    <div className="row g-12">
                      {o.items.map((it) => (
                        <div key={it.id} className="col-12 col-md-6">
                          <div className="d-flex gap-12 align-items-center border rounded-12 p-12">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={it.image || "/assets/images/thumbs/product-two-img1.png"}
                              alt={it.name || ""}
                              width={64}
                              height={64}
                              style={{ objectFit: "cover", borderRadius: 8 }}
                            />
                            <div className="flex-grow-1">
                              <div className="fw-medium text-truncate" title={it.name}>{it.name || `SP #${it.id}`}</div>
                              <div className="text-sm text-gray-600">SL: {it.quantity ?? 1}</div>
                            </div>
                            <div className="text-nowrap fw-semibold">{formatVND(it.price)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-4">
            <div className="d-flex align-items-center gap-8">
              <span className="text-sm text-gray-600">Trang {page}/{totalPages}</span>
              <select
                className="form-select form-select-sm w-auto"
                value={pageSize}
                onChange={(e) => { setPage(1); setPageSize(parseInt(e.target.value, 10)); }}
              >
                {[5,10,20].map(n => (<option key={n} value={n}>{n}/trang</option>))}
              </select>
            </div>
            <div className="d-flex gap-8">
              <button className="btn btn-outline-secondary btn-sm" disabled={page<=1} onClick={() => setPage(p => Math.max(1, p-1))}>Trước</button>
              <button className="btn btn-outline-secondary btn-sm" disabled={page>=totalPages} onClick={() => setPage(p => Math.min(totalPages, p+1))}>Sau</button>
            </div>
          </div>
        </div>
      )}
    </AccountShell>
  );
}
