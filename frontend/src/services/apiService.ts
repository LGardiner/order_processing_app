import type { 
  CreateOrderRequest, 
  CreateOrderResponse, 
  GetOrdersResponse, 
  GetProductsResponse 
} from '../types/api';

const API_BASE_URL = 'http://localhost:3001/api'; //TODO Env variable or config

class ApiService {
  private async fetchWithRetry<T>(
    url: string, 
    options: RequestInit = {}, 
    maxRetries: number = 3
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); //TODO config for timeout
        
        const response = await fetch(url, { //TODO wrap http requests in a service that handles common headers, auth and errors.
          ...options,
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
          },
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          if (response.status >= 500) {
            throw new Error(`Server error (${response.status}): Please try again later`);
          } else if (response.status === 404) {
            throw new Error('API endpoint not found. Please check if the server is running.');
          } else if (response.status >= 400) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Request failed (${response.status}): ${response.statusText}`);
          }
        }

        const data = await response.json();
        
        if (typeof data !== 'object' || data === null) {
          throw new Error('Invalid response format from server');
        }

        return data;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        
        if (lastError.message.includes('Request failed') && 
            !lastError.message.includes('(408)') &&  // Request Timeout
            !lastError.message.includes('(429)')) { // Too Many Requests
          throw lastError;
        }
        
        if (attempt === maxRetries) {
          console.error(`API call failed after ${maxRetries} attempts:`, lastError);
          throw lastError;
        }
        
        // https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/
        const baseDelay = Math.pow(2, attempt - 1) * 1000;
        const jitter = Math.random() * 500;
        const delay = baseDelay + jitter;
        
        console.warn(`API attempt ${attempt} failed, retrying in ${Math.round(delay)}ms...`, lastError.message);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError!;
  }

  async createOrder(orderData: CreateOrderRequest): Promise<CreateOrderResponse> {
    try {
      return await this.fetchWithRetry<CreateOrderResponse>(`${API_BASE_URL}/orders`, {
        method: 'POST',
        body: JSON.stringify(orderData),
      });
    } catch (error) {
      console.error('Failed to create order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create order'
      };
    }
  }

  async getOrders(): Promise<GetOrdersResponse> {
    try {
      return await this.fetchWithRetry<GetOrdersResponse>(`${API_BASE_URL}/orders`);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch orders'
      };
    }
  }

  async getProducts(): Promise<GetProductsResponse> {
    try {
      return await this.fetchWithRetry<GetProductsResponse>(`${API_BASE_URL}/products`);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch products'
      };
    }
  }

	//Not used by the UI but it could be useful so leaving it here for now
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

export const apiService = new ApiService();
