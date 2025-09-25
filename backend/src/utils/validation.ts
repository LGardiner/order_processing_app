import { CreateOrderRequest, ValidationError } from '../types/order';
import { PRODUCTS } from '../constants/products';

// Really don't like this approach but I've run out of time to implement a generic model validator
export function validateCustomerName(name: string): ValidationError[] {
  const errors: ValidationError[] = [];
  
  if (!name || name.trim().length === 0) {
    errors.push({
      field: 'customerName',
      message: 'Customer name is required'
    });
    return errors;
  }

  const trimmedName = name.trim();
  
  if (trimmedName.length < 2) {
    errors.push({
      field: 'customerName',
      message: 'Customer name must be at least 2 characters long'
    });
  }
  
  if (trimmedName.length > 50) {
    errors.push({
      field: 'customerName',
      message: 'Customer name must not exceed 50 characters'
    });
  }
  
  // Allow only letters, spaces, and hyphens
  const validNamePattern = /^[a-zA-Z\s\-]+$/;
  if (!validNamePattern.test(trimmedName)) {
    errors.push({
      field: 'customerName',
      message: 'Customer name can only contain letters, spaces, and hyphens'
    });
  }
  
  return errors;
}

export function validateProductId(productId: number): ValidationError[] {
  const errors: ValidationError[] = [];
  
  if (!productId || !Number.isInteger(productId)) {
    errors.push({
      field: 'productId',
      message: 'Product ID must be a valid integer'
    });
    return errors;
  }
  
  const validProduct = PRODUCTS.find(p => p.id === productId);
  if (!validProduct) {
    errors.push({
      field: 'productId',
      message: `Invalid product ID. Must be one of: ${PRODUCTS.map(p => p.id).join(', ')}`
    });
  }
  
  return errors;
}

export function validateCreateOrderRequest(request: CreateOrderRequest): ValidationError[] {
  const errors: ValidationError[] = [];
  
  // Validate customer name
  errors.push(...validateCustomerName(request.customerName));
  
  // Validate product ID
  errors.push(...validateProductId(request.productId));
  
  return errors;
}

// Perhaps a guid or TID would be better. Hard to say without more specific requirements or schema.
export function generateOrderId(): string {
  return `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
