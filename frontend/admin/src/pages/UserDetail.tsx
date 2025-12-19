import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Loader2, AlertCircle, User as UserIcon, Edit, Save, Trash2, X } from 'lucide-react';
import { useUser } from '../hooks/useApi';
import { useUserMutations } from '../hooks/useMutations';


const UserDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: userData, isLoading, error, refetch } = useUser(id || '');
  const { updateUser, deleteUser, toggleUserStatus } = useUserMutations();

  const user = userData?.data;

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    role: 'customer' as 'customer' | 'admin' | 'super_admin',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        role: user.role,
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!id) return;
    try {
      await updateUser.mutateAsync({ id, data: formData });
      setIsEditing(false);
      refetch();
    } catch (err) {
      console.error('Failed to update user:', err);
    }
  };

  const handleToggleStatus = async () => {
    if (!id || !user) return;
    const action = user.isActive ? 'vô hiệu hóa' : 'kích hoạt';
    if (confirm(`Bạn có chắc muốn ${action} người dùng này?`)) {
      try {
        await toggleUserStatus.mutateAsync({ id, isActive: !user.isActive });
        refetch();
      } catch (err) {
        console.error('Failed to toggle user status:', err);
      }
    }
  };

  const handleDelete = async () => {
    if (!id || !user) return;
    if (confirm(`Bạn có chắc muốn xóa người dùng "${user.email}"? Hành động này không thể hoàn tác.`)) {
      try {
        await deleteUser.mutateAsync(id);
        navigate('/users');
      } catch (err) {
        console.error('Failed to delete user:', err);
        alert('Không thể xóa người dùng. Vui lòng thử lại.');
      }
    }
  };

  const getRoleBadge = (role: string) => {
    const roleConfig: Record<string, { label: string; className: string }> = {
      customer: { label: 'Khách Hàng', className: 'bg-blue-100 text-blue-800' },
      admin: { label: 'Quản Trị', className: 'bg-purple-100 text-purple-800' },
      super_admin: { label: 'Super Admin', className: 'bg-red-100 text-red-800' },
    };

    const config = roleConfig[role] || { label: role, className: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.className}`}>
        {config.label}
      </span>
    );
  };

  const isSaving = updateUser.isPending || toggleUserStatus.isPending || deleteUser.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="card bg-red-50 border-red-200">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle size={20} />
          <p>Lỗi khi tải người dùng: {error?.message || 'Không tìm thấy người dùng'}</p>
        </div>
        <Link to="/users" className="btn btn-secondary mt-4">
          Quay lại Danh sách
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to="/users" className="btn btn-secondary">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Chi Tiết Người Dùng</h1>
            <p className="text-gray-500 mt-1">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-secondary flex items-center gap-2"
              >
                <Edit size={16} />
                Chỉnh Sửa
              </button>
              <button
                onClick={handleToggleStatus}
                disabled={isSaving}
                className={`btn ${user.isActive ? 'btn-warning' : 'btn-success'} flex items-center gap-2`}
              >
                {user.isActive ? 'Vô Hiệu Hóa' : 'Kích Hoạt'}
              </button>
              <button
                onClick={handleDelete}
                disabled={isSaving}
                className="btn btn-danger flex items-center gap-2"
              >
                <Trash2 size={16} />
                Xóa
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="btn btn-secondary flex items-center gap-2"
              >
                <X size={16} />
                Hủy
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="btn btn-primary flex items-center gap-2"
              >
                {isSaving && <Loader2 size={16} className="animate-spin" />}
                <Save size={16} />
                Lưu
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* User Info */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Thông Tin Người Dùng</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.firstName || 'User'}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                    <UserIcon size={32} className="text-gray-400" />
                  </div>
                )}
                {!isEditing ? (
                  <div>
                    <h3 className="text-xl font-medium">
                      {user.firstName} {user.lastName}
                    </h3>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                ) : (
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Họ</label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        className="input"
                        placeholder="Họ"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tên</label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        className="input"
                        placeholder="Tên"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-500">Vai Trò</p>
                  {!isEditing ? (
                    <div className="mt-1">{getRoleBadge(user.role)}</div>
                  ) : (
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value as 'customer' | 'admin' | 'super_admin' })}
                      className="input mt-1"
                    >
                      <option value="customer">Khách Hàng</option>
                      <option value="admin">Quản Trị</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Trạng Thái</p>
                  <div className="mt-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      user.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.isActive ? 'Hoạt Động' : 'Vô Hiệu'}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Số Điện Thoại</p>
                  {!isEditing ? (
                    <p className="font-medium">{user.phone || 'Chưa cập nhật'}</p>
                  ) : (
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="input mt-1"
                      placeholder="0912345678"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Account Info */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Thông Tin Tài Khoản</h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-500">User ID</p>
                <p className="font-medium font-mono text-xs">{user.id}</p>
              </div>
              <div>
                <p className="text-gray-500">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-gray-500">Ngày Tạo</p>
                <p className="font-medium">
                  {new Date(user.createdAt).toLocaleString('vi-VN')}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Cập Nhật Lần Cuối</p>
                <p className="font-medium">
                  {new Date(user.updatedAt).toLocaleString('vi-VN')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
