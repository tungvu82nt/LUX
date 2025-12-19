import { Bell, Search, User, Clock, Trash2, ShoppingCart, CheckCircle, Star, AlertCircle } from 'lucide-react';
import { useAdminAuthStore } from '../../stores/authStore';
import { useNavigate } from 'react-router-dom';
import { useAdminSocket, type OrderNotification } from '../../hooks/useAdminSocket';
import { useState } from 'react';

interface HeaderProps {
  isSidebarCollapsed: boolean;
}

const Header = ({ isSidebarCollapsed }: HeaderProps) => {
  const { user, logout } = useAdminAuthStore();
  const navigate = useNavigate();
  const { notifications, newOrdersCount, clearNotifications, markAsRead } = useAdminSocket();
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNotificationClick = (notification: OrderNotification) => {
    // Navigate based on notification type
    if (notification.type === 'new-order' || notification.type === 'payment-confirmed' || notification.type === 'order-status-changed') {
      navigate('/orders');
    } else if (notification.type === 'new-review' && notification.review?.productId) {
      navigate(`/products/${notification.review.productId}/reviews`);
    }
    setShowNotifications(false);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new-order':
        return <ShoppingCart className="text-primary-500" size={18} />;
      case 'payment-confirmed':
        return <CheckCircle className="text-green-500" size={18} />;
      case 'new-review':
        return <Star className="text-yellow-500" size={18} />;
      case 'order-status-changed':
        return <AlertCircle className="text-blue-500" size={18} />;
      default:
        return <Bell className="text-gray-500" size={18} />;
    }
  };

  return (
    <header
      className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200 z-30 transition-all duration-300 ${
        isSidebarCollapsed ? 'left-20' : 'left-64'
      }`}
    >
      <div className="flex items-center justify-between h-full px-6">
        {/* Search */}
        <div className="flex-1 max-w-lg">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm, đơn hàng, người dùng..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative">
            <button
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell size={20} className="text-gray-600" />
              {newOrdersCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {newOrdersCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                {/* Dropdown Header */}
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="font-medium text-gray-900">Thông Báo ({notifications.length})</h3>
                  {notifications.length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearNotifications();
                      }}
                      className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                    >
                      <Trash2 size={14} />
                      Xóa tất cả
                    </button>
                  )}
                </div>

                {/* Notifications List */}
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                      <Bell size={24} className="mx-auto mb-2 text-gray-300" />
                      <p>Không có thông báo</p>
                    </div>
                  ) : (
                    notifications.map((notification, index) => (
                      <div
                        key={index}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNotificationClick(notification);
                          markAsRead(index);
                        }}
                        className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                            <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                            <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                              <Clock size={12} />
                              <span>{new Date(notification.timestamp).toLocaleTimeString('vi-VN')}</span>
                              <span>•</span>
                              <span>{new Date(notification.timestamp).toLocaleDateString('vi-VN')}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Dropdown Footer */}
                {notifications.length > 0 && (
                  <div className="p-3 border-t border-gray-200 bg-gray-50">
                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        navigate('/orders');
                      }}
                      className="w-full text-center text-sm text-primary-600 hover:text-primary-800 font-medium"
                    >
                      Xem tất cả thông báo
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-900">
                {user?.firstName || 'Admin'} {user?.lastName || 'User'}
              </p>
              <p className="text-xs text-gray-500">{user?.email || 'admin@luxphone.vn'}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors"
              title="Đăng xuất"
            >
              <User size={18} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
