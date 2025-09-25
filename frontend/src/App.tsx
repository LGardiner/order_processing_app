import { useState, useEffect, useRef } from 'react';
import type { Order, Product } from './types/api';
import { apiService } from './services/apiService';
import OrderForm from './components/OrderForm';
import OrdersList from './components/OrdersList';
import ConnectionStatus from './components/ConnectionStatus';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [lastOrderTime, setLastOrderTime] = useState<number | null>(null);
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const currentIntervalRef = useRef<number>(10000); // Track current interval

  // Function to determine polling interval based on last order time
  // Adaptive polling: 2s for first 15s after order, then progressively slower
  const getPollingInterval = (): number => {
    if (!lastOrderTime) return 10000; // Default 10 seconds if no orders made
    
    const timeSinceLastOrder = Date.now() - lastOrderTime;
    
    if (timeSinceLastOrder < 15000) return 2000;      // 2 seconds for first 15 seconds
    if (timeSinceLastOrder < 60000) return 10000;     // 10 seconds for next 45 seconds  
    if (timeSinceLastOrder < 300000) return 30000;    // 30 seconds for next 4 minutes
    return 60000;                                     // 60 seconds after 5 minutes
  };

  // Polling function
  const pollOrders = async () => {
    try {
      const response = await apiService.getOrders();
      if (response.success && response.orders) {
        setOrders(response.orders);
        setIsConnected(true);
      } else {
        console.warn('Failed to fetch orders during polling:', response.error);
        setIsConnected(false);
      }
    } catch (error) {
      console.error('Polling error:', error);
      setIsConnected(false);
    }
  };

  // Setup adaptive polling
  const setupPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    const newInterval = getPollingInterval();
    currentIntervalRef.current = newInterval;
    
    pollingIntervalRef.current = setInterval(() => {
      pollOrders();
      
      // Check if interval needs to change
      const requiredInterval = getPollingInterval();
      if (requiredInterval !== currentIntervalRef.current) {
        setupPolling(); // Restart with new interval
      }
    }, newInterval);
  };

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Set up adaptive polling for order updates
  useEffect(() => {
    if (!loading) {
      setupPolling();
      
      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }
      };
    }
  }, [loading, lastOrderTime]);

  const loadInitialData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Load products and initial orders
      const [productsResponse, ordersResponse] = await Promise.all([
        apiService.getProducts(),
        apiService.getOrders()
      ]);

      if (productsResponse.success && productsResponse.products) {
        setProducts(productsResponse.products);
      } else {
        throw new Error(productsResponse.error || 'Failed to load products');
      }

      if (ordersResponse.success && ordersResponse.orders) {
        setOrders(ordersResponse.orders);
      } else {
        throw new Error(ordersResponse.error || 'Failed to load orders');
      }

      setIsConnected(true);
    } catch (error) {
      console.error('Failed to load initial data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load data');
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderSubmit = async (customerName: string, productId: number) => {
    try {
      const response = await apiService.createOrder({ customerName, productId });
      
      if (response.success && response.order) {
        // Add the new order to the list immediately
        setOrders(prevOrders => [...prevOrders, response.order!]);
        setIsConnected(true);
        
        // Update last order time - this will trigger useEffect to restart polling with fast interval
        setLastOrderTime(Date.now());
        
        return { success: true };
      } else {
        setIsConnected(false);
        return { 
          success: false, 
          error: response.error || 'Failed to create order' 
        };
      }
    } catch (error) {
      setIsConnected(false);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to create order' 
      };
    }
  };

  const handleRetry = () => {
    loadInitialData();
  };

  if (loading) {
    return (
      <ErrorBoundary>
        <div className="app">
          <div className="app__header">
            <h1>Order Processing System</h1>
          </div>
          <div className="loading">
            <div className="loading__spinner"></div>
            <p className="loading__text">Loading application...</p>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  if (error) {
    return (
      <ErrorBoundary>
        <div className="app">
          <div className="app__header">
            <h1>Order Processing System</h1>
          </div>
          <div className="error">
            <h3 className="error__title">Unable to Connect</h3>
            <p className="error__message">{error}</p>
            <p className="error__message">Please ensure the backend server is running on port 3001.</p>
            <button onClick={handleRetry} className="retry-button">
              Try Again
            </button>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="app">
        <div className="app__header">
          <h1>Order Processing System</h1>
          <ConnectionStatus isConnected={isConnected} />
        </div>
        
        <div className="app__content">
          <div className="section section--form">
            <h2 className="section__header">Create New Order</h2>
            <OrderForm 
              products={products} 
              onSubmit={handleOrderSubmit}
              disabled={!isConnected}
            />
          </div>
          
          <div className="section section--orders">
            <h2 className="section__header">Orders ({orders.length})</h2>
            <OrdersList orders={orders} />
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;
