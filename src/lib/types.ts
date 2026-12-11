export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  line: string | null;
  description: string;
  price: number | null;
  compare_at_price: number | null;
  stock: number | null;
  images: string[];
  featured: boolean;
  active: boolean;
  sort_order: number;
  created_at?: string;
};

export type OrderItem = {
  product_id: string;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  image: string | null;
};

export type Order = {
  id: string;
  order_number: number;
  user_id: string | null;
  status: string;
  customer_name: string;
  document_id: string;
  email: string;
  phone: string;
  department: string;
  city: string;
  address: string;
  notes: string | null;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  payment_method: string;
  receipt_path: string | null;
  admin_notes: string | null;
  created_at: string;
};

export type Profile = {
  id: string;
  email: string;
  role: "customer" | "superadmin";
  full_name: string | null;
  document_id: string | null;
  phone: string | null;
  department: string | null;
  city: string | null;
  address: string | null;
  created_at: string;
};
