import { orderService } from '../src/services/orderService';
import { Order, OrderStatus } from '../src/types/order';

// Mock timers for testing status transitions
jest.useFakeTimers();

describe('OrderService', () => {
  beforeEach(() => {
    // Clear any existing orders before each test
    (orderService as any).orders = [];
    (orderService as any).statusTransitionTimers.clear();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  describe('createOrder', () => {
    test('should create order with pending status', () => {
      const order = orderService.createOrder({ customerName: 'John Doe', productId: 1 });
      
      expect(order.customerName).toBe('John Doe');
      expect(order.product.id).toBe(1);
      expect(order.status).toBe(OrderStatus.PENDING);
      expect(order.id).toMatch(/^order_\d+_[a-z0-9]+$/);
      expect(order.createdAt).toBeInstanceOf(Date);
    });

    test('should store order in orders list', () => {
      const order = orderService.createOrder({ customerName: 'Jane Smith', productId: 2 });
      const orders = orderService.getAllOrders();
      
      expect(orders).toHaveLength(1);
      expect(orders[0].id).toBe(order.id);
    });

    test('should automatically transition order status', () => {
      const order = orderService.createOrder({ customerName: 'Bob Wilson', productId: 3 });
      
      // Initially pending
      expect(order.status).toBe(OrderStatus.PENDING);
      
      // After 2 seconds -> Processing
      jest.advanceTimersByTime(2000);
      expect(order.status).toBe(OrderStatus.PROCESSING);
      
      // After 8 more seconds (total 10 seconds) -> Completed  
      jest.advanceTimersByTime(8000);
      expect(order.status).toBe(OrderStatus.COMPLETED);
    });
  });

  describe('getOrderById', () => {
    test('should return order if found', () => {
      const order = orderService.createOrder({ customerName: 'Alice Cooper', productId: 1 });
      const foundOrder = orderService.getOrderById(order.id);
      
      expect(foundOrder).toBeDefined();
      expect(foundOrder?.id).toBe(order.id);
    });

    test('should return undefined if order not found', () => {
      const foundOrder = orderService.getOrderById('nonexistent-id');
      expect(foundOrder).toBeUndefined();
    });
  });

  describe('getAllOrders', () => {
    test('should return empty array initially', () => {
      const orders = orderService.getAllOrders();
      expect(orders).toHaveLength(0);
    });

    test('should return all created orders', () => {
      orderService.createOrder({ customerName: 'Order 1', productId: 1 });
      orderService.createOrder({ customerName: 'Order 2', productId: 2 });
      orderService.createOrder({ customerName: 'Order 3', productId: 3 });
      
      const orders = orderService.getAllOrders();
      expect(orders).toHaveLength(3);
    });

    test('should return orders in creation order', () => {
      const order1 = orderService.createOrder({ customerName: 'First', productId: 1 });
      const order2 = orderService.createOrder({ customerName: 'Second', productId: 2 });
      
      const orders = orderService.getAllOrders();
      expect(orders[0].id).toBe(order1.id);
      expect(orders[1].id).toBe(order2.id);
    });
  });

  describe('cleanup', () => {
    test('should clear all timers on cleanup', () => {
      orderService.createOrder({ customerName: 'Test Order', productId: 1 });
      
      const clearTimeoutSpy = jest.spyOn(global, 'clearTimeout');
      orderService.cleanup();
      
      expect(clearTimeoutSpy).toHaveBeenCalled();
    });
  });
});
