import { useState, useEffect } from 'react';
import { Save, Store, CreditCard, Truck, Bell, Loader2, Check } from 'lucide-react';
import { useAdminAuthStore } from '../stores/authStore';
import { createAuthenticatedApi } from '../lib/api';
import toast from 'react-hot-toast';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('store');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const token = useAdminAuthStore((state) => state.token);

  // Store settings
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'LUXPHONE',
    storeEmail: 'contact@luxphone.vn',
    storePhone: '1900 6868',
    storeAddress: '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
    currency: 'VND',
    language: 'vi',
  });

  // Payment settings
  const [paymentSettings, setPaymentSettings] = useState({
    enableCOD: true,
    enableBankTransfer: true,
    enableMomo: false,
    enableZaloPay: false,
    enableVNPay: true,
    bankName: 'Vietcombank',
    bankAccount: '1234567890',
    bankOwner: 'LUXPHONE STORE',
  });

  // Shipping settings
  const [shippingSettings, setShippingSettings] = useState({
    freeShippingThreshold: 5000000,
    standardShippingFee: 30000,
    expressShippingFee: 50000,
    enableFreeShipping: true,
    enableExpressShipping: true,
  });

  // Notification settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNewOrder: true,
    emailOrderStatus: true,
    emailLowStock: true,
    smsNewOrder: false,
    smsOrderStatus: false,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      if (!token) return;
      const api = createAuthenticatedApi(token);
      
      try {
        const [storeRes, paymentRes, shippingRes] = await Promise.allSettled([
          api.settings.getStore(),
          api.settings.getPayment(),
          api.settings.getShipping(),
        ]);

        if (storeRes.status === 'fulfilled' && storeRes.value.success) {
          setStoreSettings(prev => ({ ...prev, ...storeRes.value.data }));
        }
        if (paymentRes.status === 'fulfilled' && paymentRes.value.success) {
          setPaymentSettings(prev => ({ ...prev, ...paymentRes.value.data }));
        }
        if (shippingRes.status === 'fulfilled' && shippingRes.value.success) {
          setShippingSettings(prev => ({ ...prev, ...shippingRes.value.data }));
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
        toast.error('Không thể tải cài đặt. Vui lòng thử lại.');
      }
    };

    fetchSettings();
  }, [token]);

  const handleSave = async () => {
    if (!token) return;
    setIsSaving(true);
    const api = createAuthenticatedApi(token);

    try {
      let promise;
      switch (activeTab) {
        case 'store':
          promise = api.settings.updateStore(storeSettings);
          break;
        case 'payment':
          promise = api.settings.updatePayment(paymentSettings);
          break;
        case 'shipping':
          promise = api.settings.updateShipping(shippingSettings);
          break;
        default:
          promise = Promise.resolve();
      }

      await promise;
      setIsSaving(false);
      setSaved(true);
      toast.success('Lưu cài đặt thành công');
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Lưu thất bại. Vui lòng thử lại.');
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'store', label: 'Cửa Hàng', icon: Store },
    { id: 'payment', label: 'Thanh Toán', icon: CreditCard },
    { id: 'shipping', label: 'Vận Chuyển', icon: Truck },
    { id: 'notifications', label: 'Thông Báo', icon: Bell },
  ];

  const formatCurrency = (value: number) => {
    return value.toLocaleString('vi-VN') + '₫';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cài Đặt</h1>
          <p className="text-gray-500 mt-1">Quản lý cấu hình cửa hàng của bạn</p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="btn btn-primary flex items-center gap-2"
        >
          {isSaving ? (
            <Loader2 size={16} className="animate-spin" />
          ) : saved ? (
            <Check size={16} />
          ) : (
            <Save size={16} />
          )}
          {saved ? 'Đã Lưu!' : 'Lưu Thay Đổi'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tabs */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                  activeTab === tab.id
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon size={20} />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="card">
            {/* Store Settings */}
            {activeTab === 'store' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Store size={20} />
                  Thông Tin Cửa Hàng
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tên Cửa Hàng
                    </label>
                    <input
                      type="text"
                      value={storeSettings.storeName}
                      onChange={(e) => setStoreSettings({ ...storeSettings, storeName: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={storeSettings.storeEmail}
                      onChange={(e) => setStoreSettings({ ...storeSettings, storeEmail: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Số Điện Thoại
                    </label>
                    <input
                      type="tel"
                      value={storeSettings.storePhone}
                      onChange={(e) => setStoreSettings({ ...storeSettings, storePhone: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Đơn Vị Tiền Tệ
                    </label>
                    <select
                      value={storeSettings.currency}
                      onChange={(e) => setStoreSettings({ ...storeSettings, currency: e.target.value })}
                      className="input"
                    >
                      <option value="VND">VND - Việt Nam Đồng</option>
                      <option value="USD">USD - US Dollar</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Địa Chỉ
                    </label>
                    <textarea
                      value={storeSettings.storeAddress}
                      onChange={(e) => setStoreSettings({ ...storeSettings, storeAddress: e.target.value })}
                      className="input"
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Payment Settings */}
            {activeTab === 'payment' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <CreditCard size={20} />
                  Phương Thức Thanh Toán
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">Thanh toán khi nhận hàng (COD)</p>
                      <p className="text-sm text-gray-500">Khách hàng trả tiền khi nhận hàng</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentSettings.enableCOD}
                        onChange={(e) => setPaymentSettings({ ...paymentSettings, enableCOD: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">Chuyển khoản ngân hàng</p>
                      <p className="text-sm text-gray-500">Thanh toán qua chuyển khoản</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentSettings.enableBankTransfer}
                        onChange={(e) => setPaymentSettings({ ...paymentSettings, enableBankTransfer: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">VNPay</p>
                      <p className="text-sm text-gray-500">Thanh toán qua ví VNPay</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentSettings.enableVNPay}
                        onChange={(e) => setPaymentSettings({ ...paymentSettings, enableVNPay: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">MoMo</p>
                      <p className="text-sm text-gray-500">Thanh toán qua ví MoMo</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={paymentSettings.enableMomo}
                        onChange={(e) => setPaymentSettings({ ...paymentSettings, enableMomo: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="font-medium mb-4">Thông Tin Ngân Hàng</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ngân Hàng</label>
                      <input
                        type="text"
                        value={paymentSettings.bankName}
                        onChange={(e) => setPaymentSettings({ ...paymentSettings, bankName: e.target.value })}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Số Tài Khoản</label>
                      <input
                        type="text"
                        value={paymentSettings.bankAccount}
                        onChange={(e) => setPaymentSettings({ ...paymentSettings, bankAccount: e.target.value })}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Chủ Tài Khoản</label>
                      <input
                        type="text"
                        value={paymentSettings.bankOwner}
                        onChange={(e) => setPaymentSettings({ ...paymentSettings, bankOwner: e.target.value })}
                        className="input"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Shipping Settings */}
            {activeTab === 'shipping' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Truck size={20} />
                  Cài Đặt Vận Chuyển
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">Miễn phí vận chuyển</p>
                      <p className="text-sm text-gray-500">Miễn phí cho đơn hàng từ {formatCurrency(shippingSettings.freeShippingThreshold)}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shippingSettings.enableFreeShipping}
                        onChange={(e) => setShippingSettings({ ...shippingSettings, enableFreeShipping: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">Giao hàng nhanh</p>
                      <p className="text-sm text-gray-500">Giao trong 1-2 ngày với phí {formatCurrency(shippingSettings.expressShippingFee)}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shippingSettings.enableExpressShipping}
                        onChange={(e) => setShippingSettings({ ...shippingSettings, enableExpressShipping: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="font-medium mb-4">Phí Vận Chuyển</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Miễn phí từ (VNĐ)</label>
                      <input
                        type="number"
                        value={shippingSettings.freeShippingThreshold}
                        onChange={(e) => setShippingSettings({ ...shippingSettings, freeShippingThreshold: parseInt(e.target.value) || 0 })}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phí tiêu chuẩn (VNĐ)</label>
                      <input
                        type="number"
                        value={shippingSettings.standardShippingFee}
                        onChange={(e) => setShippingSettings({ ...shippingSettings, standardShippingFee: parseInt(e.target.value) || 0 })}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phí giao nhanh (VNĐ)</label>
                      <input
                        type="number"
                        value={shippingSettings.expressShippingFee}
                        onChange={(e) => setShippingSettings({ ...shippingSettings, expressShippingFee: parseInt(e.target.value) || 0 })}
                        className="input"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notification Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Bell size={20} />
                  Thông Báo
                </h2>

                <div>
                  <h3 className="font-medium mb-4">Thông báo Email</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={notificationSettings.emailNewOrder}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, emailNewOrder: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span>Thông báo đơn hàng mới</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={notificationSettings.emailOrderStatus}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, emailOrderStatus: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span>Thông báo cập nhật trạng thái đơn hàng</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={notificationSettings.emailLowStock}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, emailLowStock: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span>Cảnh báo sản phẩm sắp hết hàng</span>
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="font-medium mb-4">Thông báo SMS</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={notificationSettings.smsNewOrder}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, smsNewOrder: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span>Thông báo đơn hàng mới qua SMS</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={notificationSettings.smsOrderStatus}
                        onChange={(e) => setNotificationSettings({ ...notificationSettings, smsOrderStatus: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span>Thông báo cập nhật trạng thái qua SMS</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
