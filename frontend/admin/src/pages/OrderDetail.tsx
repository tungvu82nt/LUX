import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertCircle, Save } from 'lucide-react';
import { useOrder } from '../hooks/useApi';
import { useOrderMutations } from '../hooks/useMutations';
import { useState, useEffect } from 'react';
import type { OrderItem } from '../lib/api';

const OrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: orderData, isLoading, error } = useOrder(id || '');
  const { updateOrderStatus } = useOrderMutations();
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const order = orderData?.data;

  // Set initial status when order loads
  useEffect(() => {
    if (order && !selectedStatus) {
      setSelectedStatus(order.status);
    }
  }, [order, selectedStatus]);

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
      processing: { label: 'Processing', className: 'bg-blue-100 text-blue-800' },
      shipped: { label: 'Shipped', className: 'bg-purple-100 text-purple-800' },
      delivered: { label: 'Delivered', className: 'bg-green-100 text-green-800' },
      cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
    };

    const config = statusConfig[status] || { label: status, className: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.className}`}>
        {config.label}
      </span>
    );
  };

  const handleStatusUpdate = async () => {
    if (!id || !selectedStatus || selectedStatus === order?.status) return;

    setIsSaving(true);
    try {
      await updateOrderStatus.mutateAsync({ id, status: selectedStatus });
      // Status will be updated via query invalidation
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="card bg-red-50 border-red-200">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle size={20} />
          <p>Error loading order: {error?.message || 'Order not found'}</p>
        </div>
        <Link to="/orders" className="btn btn-secondary mt-4">
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to="/orders" className="btn btn-secondary">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Order Details</h1>
            <p className="text-gray-500 mt-1">Order #{order.orderNumber}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Status */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Order Status</h2>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                {getStatusBadge(order.status)}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="input"
                  disabled={isSaving}
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                {selectedStatus !== order.status && (
                  <button
                    onClick={handleStatusUpdate}
                    disabled={isSaving}
                    className="btn btn-primary flex items-center gap-2"
                  >
                    {isSaving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    Update
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Order Items */}
          {order.items && order.items.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Order Items</h2>
              <div className="space-y-4">
                {order.items.map((item: OrderItem) => (
                  <div key={item.id} className="flex gap-4 border-b pb-4 last:border-0">
                    {item.productImage && (
                      <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden">
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-medium">{item.productName}</h3>
                      <p className="text-sm text-gray-500">Số lượng: {item.quantity}</p>
                      <p className="text-sm text-gray-500">Giá: {parseFloat(item.price).toLocaleString('vi-VN')}₫</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{parseFloat(item.subtotal).toLocaleString('vi-VN')}₫</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Address */}
          {order.shippingAddress && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Địa Chỉ Giao Hàng</h2>
              <div className="text-sm text-gray-600 space-y-1">
                <p className="font-medium">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && (
                  <p>{order.shippingAddress.addressLine2}</p>
                )}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.country}
                  {order.shippingAddress.postalCode && ` ${order.shippingAddress.postalCode}`}
                </p>
              </div>
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Ghi Chú Đơn Hàng</h2>
              <p className="text-sm text-gray-600">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          {order.user && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Khách Hàng</h2>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-gray-500">Họ Tên</p>
                  <p className="font-medium">
                    {order.user.firstName} {order.user.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Email</p>
                  <p className="font-medium">{order.user.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Order Summary */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Tổng Kết Đơn Hàng</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Tạm Tính</span>
                <span className="font-medium">{parseFloat(order.subtotal).toLocaleString('vi-VN')}₫</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phí Vận Chuyển</span>
                <span className="font-medium">{parseFloat(order.shippingFee).toLocaleString('vi-VN')}₫</span>
              </div>
              {parseFloat(order.discount) > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Giảm Giá</span>
                  <span className="font-medium text-red-600">
                    -{parseFloat(order.discount).toLocaleString('vi-VN')}₫
                  </span>
                </div>
              )}
              <div className="border-t pt-2 mt-2 flex justify-between">
                <span className="font-semibold">Tổng Cộng</span>
                <span className="font-semibold text-lg">{parseFloat(order.total).toLocaleString('vi-VN')}₫</span>
              </div>
            </div>
          </div>

          {/* Order Timeline */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Timeline</h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-500">Created</p>
                <p className="font-medium">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              {order.shippedAt && (
                <div>
                  <p className="text-gray-500">Shipped</p>
                  <p className="font-medium">
                    {new Date(order.shippedAt).toLocaleString()}
                  </p>
                </div>
              )}
              {order.deliveredAt && (
                <div>
                  <p className="text-gray-500">Delivered</p>
                  <p className="font-medium">
                    {new Date(order.deliveredAt).toLocaleString()}
                  </p>
                </div>
              )}
              {order.cancelledAt && (
                <div>
                  <p className="text-gray-500">Cancelled</p>
                  <p className="font-medium">
                    {new Date(order.cancelledAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;

