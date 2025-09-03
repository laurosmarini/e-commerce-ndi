import React, { useState, useEffect } from 'react';

interface OrderItem {
  product_id: number;
  product_name: string;
  quantity: number;
  price_at_purchase: number;
  image_url?: string;
}

interface Order {
  id: number;
  user_id: number;
  order_date: string;
  total_amount: number;
  status: string;
  items: OrderItem[];
}

interface OrderHistoryProps {
  userId: number; // The ID of the user whose orders to fetch
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ userId }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        // Replace with your actual backend URL
        const response = await fetch(`http://localhost:5000/api/orders/${userId}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: Order[] = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch orders');
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId]);

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h3>Loading Order History...</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
        <h3>Error: {error}</h3>
        <p>Please ensure the backend server is running and accessible.</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h3>No orders found for this user.</h3>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '900px',
      margin: '0 auto',
      padding: '20px',
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
      borderRadius: '8px',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)'
    }}>
      <h2 style={{ color: '#00F3FF', marginBottom: '30px', textAlign: 'center' }}>
        Order History
      </h2>
      {
        orders.map((order) => (
          <div key={order.id} style={{
            marginBottom: '25px',
            padding: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '6px',
            border: '1px solid rgba(0, 243, 255, 0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px' }}>
              <h3 style={{ margin: 0, color: '#00FFA3' }}>Order #{order.id}</h3>
              <span style={{ color: '#ccc', fontSize: '0.9em' }}>
                {new Date(order.order_date).toLocaleDateString()} {new Date(order.order_date).toLocaleTimeString()}
              </span>
            </div>
            <div style={{ marginBottom: '15px' }}>
              <p><strong>Total:</strong> ${order.total_amount.toFixed(2)}</p>
              <p><strong>Status:</strong> <span style={{ color: order.status === 'pending' ? 'orange' : order.status === 'completed' ? '#00FFA3' : 'red' }}>{order.status}</span></p>
            </div>
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '15px' }}>
              <h4 style={{ color: '#00F3FF', marginBottom: '10px' }}>Items:</h4>
              {
                order.items.length > 0 ? (
                  order.items.map((item) => (
                    <div key={item.product_id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      marginBottom: '10px',
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      padding: '10px',
                      borderRadius: '4px'
                    }}>
                      {item.image_url && (
                        <img src={item.image_url} alt={item.product_name} style={{ width: '50px', height: '50px', marginRight: '15px', borderRadius: '4px', objectFit: 'cover' }} />
                      )}
                      <div>
                        <p style={{ margin: 0, fontWeight: 'bold' }}>{item.product_name}</p>
                        <p style={{ margin: 0, fontSize: '0.9em', color: '#ccc' }}>Qty: {item.quantity} @ ${item.price_at_purchase.toFixed(2)} each</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No items found for this order.</p>
                )
              }
            </div>
          </div>
        ))
      }
    </div>
  );
};

export default OrderHistory;
