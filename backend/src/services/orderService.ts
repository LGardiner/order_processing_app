import { Order, OrderStatus, CreateOrderRequest } from '../types/order';
import { PRODUCTS } from '../constants/products';
import { generateOrderId } from '../utils/validation';

class OrderService {
  private orders: Order[] = [];
  private statusTransitionTimers: Map<string, NodeJS.Timeout[]> = new Map();

  createOrder(request: CreateOrderRequest): Order {
    const product = PRODUCTS.find(p => p.id === request.productId);
    if (!product) {
      throw new Error('Invalid product ID');
    }

    const order: Order = {
      id: generateOrderId(),
      customerName: request.customerName.trim(),
      product,
      status: OrderStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.orders.push(order);
    console.log(`New order created: ${order.id} for ${order.customerName}`);
    
    // Start the status transition timers
    this.startStatusTransitions(order.id);
    
    return order;
  }

  getAllOrders(): Order[] {
    return [...this.orders]; // Return a copy to prevent external modification
  }

  getOrderById(id: string): Order | undefined {
    return this.orders.find(order => order.id === id);
  }

  updateOrderStatus(id: string, status: OrderStatus): Order | undefined {
    const order = this.orders.find(order => order.id === id);
    if (!order) {
      return undefined;
    }

    order.status = status;
    order.updatedAt = new Date();
    console.log(`Order ${id} status updated to: ${status}`);
    
    return order;
  }

  // Start automatic status transitions for an order
  private startStatusTransitions(orderId: string): void {
    const timers: NodeJS.Timeout[] = [];

    // Transition to PROCESSING after 2 seconds
    const processingTimer = setTimeout(() => {
      this.updateOrderStatus(orderId, OrderStatus.PROCESSING);
    }, 2000);
    timers.push(processingTimer);

    // Transition to COMPLETED after 10 seconds total (8 seconds after PROCESSING)
    const completedTimer = setTimeout(() => {
      this.updateOrderStatus(orderId, OrderStatus.COMPLETED);
      // Clean up timers after completion
      this.clearStatusTransitions(orderId);
    }, 10000);
    timers.push(completedTimer);

    // Store timers for potential cleanup
    this.statusTransitionTimers.set(orderId, timers);
  }

  // Clear status transition timers for an order
  private clearStatusTransitions(orderId: string): void {
    const timers = this.statusTransitionTimers.get(orderId);
    if (timers) {
      timers.forEach(timer => clearTimeout(timer));
      this.statusTransitionTimers.delete(orderId);
    }
  }

  // Clean up all timers (useful for graceful shutdown)
  public cleanup(): void {
    this.statusTransitionTimers.forEach((timers, orderId) => {
      this.clearStatusTransitions(orderId);
    });
  }

  // Get orders count for debugging
  getOrdersCount(): number {
    return this.orders.length;
  }

  // Clear all orders (useful for development/testing)
  clearAllOrders(): void {
    console.log(`Clearing all orders (${this.orders.length} orders)`);
    
    // Clear all status transition timers
    this.statusTransitionTimers.forEach((timers, orderId) => {
      this.clearStatusTransitions(orderId);
    });
    
    // Clear the orders array
    this.orders = [];
    
    console.log('All orders cleared');
  }
}

// Create a singleton instance
export const orderService = new OrderService();
