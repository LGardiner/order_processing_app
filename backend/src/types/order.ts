export interface Product {
  id: number;
  name: string;
  price: number;
}

export enum OrderStatus {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  COMPLETED = 'Completed'
}

export interface Order {
  id: string;
  customerName: string;
  product: Product;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderRequest {
  customerName: string;
  productId: number;
}

export interface CreateOrderResponse {
  success: boolean;
  order?: Order;
  error?: string;
}

export interface GetOrdersResponse {
  success: boolean;
  orders?: Order[];
  error?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}
