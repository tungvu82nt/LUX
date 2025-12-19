import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Settings,
  ChevronLeft,
  LogOut,
  Smartphone,
} from 'lucide-react';
import { useAdminAuthStore } from '../../stores/authStore';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Tổng Quan', path: '/' },
  { icon: Package, label: 'Sản Phẩm', path: '/products' },
  { icon: FolderTree, label: 'Danh Mục', path: '/categories' },
  { icon: ShoppingCart, label: 'Đơn Hàng', path: '/orders' },
  { icon: Users, label: 'Người Dùng', path: '/users' },
  { icon: Settings, label: 'Cài Đặt', path: '/settings' },
];

const Sidebar = ({ isCollapsed, onToggle }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAdminAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-gray-900 text-white transition-all duration-300 z-40 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        {!isCollapsed && (
          <Link to="/" className="flex items-center gap-2">
            <Smartphone size={24} className="text-primary-400" />
            <div>
              <span className="text-lg font-bold tracking-wider">LUXPHONE</span>
              <span className="text-xs text-gray-400 ml-1">Admin</span>
            </div>
          </Link>
        )}
        {isCollapsed && (
          <Link to="/" className="mx-auto">
            <Smartphone size={24} className="text-primary-400" />
          </Link>
        )}
        <button
          onClick={onToggle}
          className={`p-2 rounded-lg hover:bg-gray-800 transition-colors ${isCollapsed ? 'hidden' : ''}`}
        >
          <ChevronLeft
            size={20}
            className={`transition-transform duration-300 ${
              isCollapsed ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Toggle button when collapsed */}
      {isCollapsed && (
        <button
          onClick={onToggle}
          className="w-full p-4 flex justify-center hover:bg-gray-800 transition-colors"
        >
          <ChevronLeft size={20} className="rotate-180" />
        </button>
      )}

      {/* Navigation */}
      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              title={isCollapsed ? item.label : undefined}
            >
              <item.icon size={20} />
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
        <button 
          onClick={handleLogout}
          className="sidebar-link w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Đăng Xuất</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
