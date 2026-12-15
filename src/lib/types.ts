export type Color = { name: string; hex: string };
export type ProductImage = { id: string; url: string; path: string; position: number };
export type ProductSize = { size: string; stock: number };

export type Collection = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  image_path: string | null;
  published: boolean;
  sort_order: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  colors: Color[];
  featured: boolean;
  published: boolean;
  collection_id: string | null;
  created_at: string;
  product_images: ProductImage[];
  product_sizes: ProductSize[];
};

export type OrderItem = {
  id: string;
  name: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
  image_url: string | null;
};

export type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  notes: string;
  total: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  created_at: string;
  order_items: OrderItem[];
};
