import { Router, Request, Response } from 'express';
import { CreateOrderRequest, CreateOrderResponse, GetOrdersResponse } from '../types/order';
import { validateCreateOrderRequest } from '../utils/validation';
import { orderService } from '../services/orderService';
import { PRODUCTS } from '../constants/products';

const router = Router();

// POST /api/orders - Create a new order
router.post('/orders', (req: Request, res: Response) => {
  try {
    const orderRequest: CreateOrderRequest = req.body;
    
    // Validate request data
    const validationErrors = validateCreateOrderRequest(orderRequest);
    
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Create the order
    const order = orderService.createOrder(orderRequest);
    
    res.status(201).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Error creating order:', error);
    
    const response: CreateOrderResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create order'
    };
    
    res.status(500).json(response);
  }
});

// GET /api/orders - Get all orders
router.get('/orders', (req: Request, res: Response) => {
  try {
    const orders = orderService.getAllOrders();
    
    res.json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    
    const response: GetOrdersResponse = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch orders'
    };
    
    res.status(500).json(response);
  }
});

// GET /api/orders/count - Get order count (for debugging)
router.get('/orders/count', (req: Request, res: Response) => {
  try {
    const count = orderService.getOrdersCount();
    res.json({ count });
  } catch (error) {
    console.error('Error getting order count:', error);
    res.status(500).json({ error: 'Failed to get order count' });
  }
});

// GET /api/products - Get available products
router.get('/products', (req: Request, res: Response) => {
  try {
    res.json({ 
      success: true, 
      products: PRODUCTS 
    });
  } catch (error) {
    console.error('Error getting products:', error);
    res.status(500).json({ success: false, error: 'Failed to get products' });
  }
});

export default router;
