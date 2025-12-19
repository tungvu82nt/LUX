import {
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  FolderTree,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDashboardStats, useProducts } from '../hooks/useApi';

const Dashboard = () => {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: productsData, isLoading: productsLoading } = useProducts({ limit: 5 });
  
  const products = productsData?.data || [];

  const statsCards = [
    {
      label: 'Total Products',
      value: stats?.totalProducts || 0,
      change: '+3.1%',
      trend: 'up' as const,
      icon: Package,
      color: 'bg-purple-500',
    },
    {
      label: 'Total Categories',
      value: stats?.totalCategories || 0,
      change: '+0%',
      trend: 'up' as const,
      icon: FolderTree,
      color: 'bg-blue-500',
    },
    {
      label: 'Total Stock',
      value: stats?.totalStock || 0,
      change: '+5.2%',
      trend: 'up' as const,
      icon: ShoppingCart,
      color: 'bg-green-500',
    },
    {
      label: 'Active Products',
      value: stats?.activeProducts || 0,
      change: '+1.5%',
      trend: 'up' as const,
      icon: Users,
      color: 'bg-orange-500',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return 'badge badge-success';
      case 'draft':
        return 'badge badge-warning';
      case 'out_of_stock':
        return 'badge badge-danger';
      default:
        return 'badge';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tổng Quan</h1>
        <p className="text-gray-500 mt-1">Chào mừng trở lại! Đây là tình hình cửa hàng của bạn.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat) => (
          <div key={stat.label} className="card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                {statsLoading ? (
                  <div className="h-8 w-16 bg-gray-200 animate-pulse rounded mt-1" />
                ) : (
                  <p className="stat-value mt-1">{stat.value.toLocaleString()}</p>
                )}
                <div className="flex items-center gap-1 mt-2">
                  {stat.trend === 'up' ? (
                    <TrendingUp size={16} className="text-green-500" />
                  ) : (
                    <TrendingDown size={16} className="text-red-500" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {stat.change}
                  </span>
                  <span className="text-xs text-gray-400">vs last month</span>
                </div>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon size={24} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Products */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Recent Products</h2>
          <Link 
            to="/products" 
            className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {productsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-gray-400" size={32} />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <Package className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No products yet</p>
            <Link 
              to="/products" 
              className="text-primary-600 hover:underline text-sm mt-2 inline-block"
            >
              Add your first product
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Sản Phẩm</th>
                  <th>Danh Mục</th>
                  <th>Giá</th>
                  <th>Tồn Kho</th>
                  <th>Trạng Thái</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="font-medium text-gray-900">{product.name}</td>
                    <td className="text-gray-600">{product.category?.name || '-'}</td>
                    <td className="font-medium">{parseFloat(product.price).toLocaleString('vi-VN')}₫</td>
                    <td>
                      <span className={product.stock === 0 ? 'text-red-600' : ''}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <span className={getStatusBadge(product.status)}>
                        {product.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/products" className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-purple-100">
              <Package size={24} className="text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Manage Products</h3>
              <p className="text-sm text-gray-500">Add, edit, or remove products</p>
            </div>
          </div>
        </Link>
        
        <Link to="/categories" className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-blue-100">
              <FolderTree size={24} className="text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Categories</h3>
              <p className="text-sm text-gray-500">Organize your products</p>
            </div>
          </div>
        </Link>
        
        <Link to="/orders" className="card hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-100">
              <ShoppingCart size={24} className="text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Orders</h3>
              <p className="text-sm text-gray-500">View and manage orders</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
