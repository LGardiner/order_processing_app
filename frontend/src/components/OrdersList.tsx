import type { Order } from '../types/api';
import { OrderStatus } from '../types/api';

interface OrdersListProps {
  orders: Order[];
}

function OrdersList({ orders }: OrdersListProps) {
  const getStatusClass = (status: OrderStatus): string => {
    switch (status) {
      case OrderStatus.PENDING:
        return 'order-card__status--pending';
      case OrderStatus.PROCESSING:
        return 'order-card__status--processing';
      case OrderStatus.COMPLETED:
        return 'order-card__status--completed';
      default:
        return 'order-card__status--unknown';
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('en-NZ', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-NZ', {
      style: 'currency',
      currency: 'NZD'
    }).format(price);
  };

  if (orders.length === 0) {
    return (
      <div className="orders-list">
        <div className="orders-list__empty">
          <h3 className="orders-list__empty-title">No orders yet</h3>
          <p>Create your first order using the form on the left.</p>
        </div>
      </div>
    );
  }

  // Sort orders by creation date
  const sortedOrders = [...orders].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="orders-list">
      <div className="orders-list__stats">
        <div className="stat">
          <span className="stat__number">{orders.length}</span>
          <span className="stat__label">Total Orders</span>
        </div>
        <div className="stat">
          <span className="stat__number">
            {orders.filter(o => o.status === OrderStatus.COMPLETED).length}
          </span>
          <span className="stat__label">Completed</span>
        </div>
        <div className="stat">
          <span className="stat__number">
            {orders.filter(o => o.status === OrderStatus.PROCESSING).length}
          </span>
          <span className="stat__label">Processing</span>
        </div>
        <div className="stat">
          <span className="stat__number">
            {orders.filter(o => o.status === OrderStatus.PENDING).length}
          </span>
          <span className="stat__label">Pending</span>
        </div>
      </div>

      <div className="orders-list__container">
        {sortedOrders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-card__header">
              <div className="order-card__id">
                <strong>#{order.id.slice(-8)}</strong>
              </div>
              <div className={`order-card__status ${getStatusClass(order.status)}`}>
                <span>{order.status}</span>
              </div>
            </div>

            <div className="order-card__details">
              <div className="detail-row">
                <span className="detail-row__label">Customer:</span>
                <span className="detail-row__value">{order.customerName}</span>
              </div>
              <div className="detail-row">
                <span className="detail-row__label">Product:</span>
                <span className="detail-row__value">
                  {order.product.name} - {formatPrice(order.product.price)}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-row__label">Created:</span>
                <span className="detail-row__value">{formatDate(order.createdAt)}</span>
              </div>
              {order.updatedAt !== order.createdAt && (
                <div className="detail-row">
                  <span className="detail-row__label">Updated:</span>
                  <span className="detail-row__value">{formatDate(order.updatedAt)}</span>
                </div>
              )}
            </div>

            {order.status === OrderStatus.PROCESSING && (
              <div className="order-card__processing-indicator">
                <div className="progress-bar">
                  <div className="progress-bar__fill"></div>
                </div>
                <span className="processing-text">Processing your order...</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrdersList;
