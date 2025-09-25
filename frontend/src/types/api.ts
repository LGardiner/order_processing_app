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
  createdAt: string; // ISO string from backend
  updatedAt: string; // ISO string from backend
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

export interface GetProductsResponse {
  success: boolean;
  products?: Product[];
  error?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface FormErrors {
  customerName?: string;
  productId?: string;
  general?: string;
}

//TODO I would probably handle responses in a more generic way if the requirements were complex or likely to grow.
// interface BaseResponse {
//   success: boolean;
//   error?: string;
// }

// interface DataResponse<T> extends BaseResponse {
//   data?: T;
// }

// export interface CreateOrderResponse extends DataResponse<Order> {}
// export interface GetOrdersResponse extends DataResponse<Order[]> {}
// export interface GetProductsResponse extends DataResponse<Product[]> {}