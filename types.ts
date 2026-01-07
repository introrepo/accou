
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  imageUrl: string;
  barcode: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface SaleTransaction {
  id: string;
  items: CartItem[];
  total: number;
  timestamp: number;
  paymentMethod: 'cash' | 'card';
}

export interface DashboardStats {
  totalSales: number;
  totalProfit: number;
  lowStockItems: number;
  transactionsCount: number;
}
