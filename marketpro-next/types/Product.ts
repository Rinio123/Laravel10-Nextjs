export interface Product {
  id: number;
  ten: string;
  slug: string;
  gia: {
    current: number;
    original: number;
    discount_percent: number;
  };
  sold: {
    total_sold: number;
  };
  rating: {
    average: number;
    count: number;
  };
  trangthai: {
    in_stock: boolean;
  };
}

export interface ProductResponse {
  status: boolean;
  message: string;
  data: Product[];
  filters?: {
    danhmucs?: { id: number; ten: string; slug: string }[];
    locgias?: { label: string; value: string }[];
    thuonghieus?: { id: number; ten: string; slug: string }[];
  };
}
