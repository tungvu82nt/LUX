# 🔍 VẤN ĐỀ: Hình ảnh MacBook hiển thị sai

> **Báo cáo:** Hình ảnh MacBook đang hiển thị placeholder túi xách thay vì hình ảnh MacBook

**Ngày phát hiện:** 2025-12-11  
**Status:** ✅ Đã xác định nguyên nhân, cần fix

---

## 🐛 VẤN ĐỀ

### Hiện trạng
- **Sản phẩm:** MacBook Pro 14 inch M3
- **Hình ảnh hiển thị:** `product-bag.jpg` (túi xách) - placeholder
- **Hình ảnh mong muốn:** Hình ảnh MacBook thực tế

### Nguyên nhân
1. **URL trong database:** `https://cdn.shop.com/macbookpro14.jpg`
2. **CORS Block:** URL này bị chặn bởi CORS policy
3. **Frontend Filter:** `isLikelyInvalidUrl()` detect và filter URL này
4. **Fallback:** Tự động fallback về `productBagImg` (túi xách)

---

## ✅ GIẢI PHÁP ĐÃ THỰC HIỆN

### 1. Cập nhật Placeholder Logic
**File:** `frontend/client/src/utils/productImage.ts`

Thêm function `getPlaceholderByCategory()` để:
- Chọn placeholder phù hợp với category
- Phân biệt tech products (laptop, điện thoại) vs fashion products

**Code:**
```typescript
function getPlaceholderByCategory(product: Product | undefined | null): string {
  if (!product || !product.category) return productBagImg;
  
  const categorySlug = product.category.slug?.toLowerCase() || '';
  const categoryName = product.category.name?.toLowerCase() || '';
  
  // Tech categories
  if (
    categorySlug.includes('laptop') || 
    categorySlug.includes('dien-thoai') ||
    categorySlug.includes('phone')
  ) {
    return productBagImg; // Tạm thời dùng bag, cần thay bằng tech placeholder
  }
  
  // Fashion categories
  if (
    categorySlug.includes('dress') ||
    categorySlug.includes('ready-to-wear')
  ) {
    return productDressImg;
  }
  
  return productBagImg;
}
```

---

## 📋 GIẢI PHÁP ĐỀ XUẤT

### Option 1: Tìm hình ảnh MacBook hợp lệ (Khuyến nghị)
1. **Tìm nguồn hình ảnh:**
   - Unsplash (free, no CORS issues)
   - Pexels (free, no CORS issues)
   - Local assets (upload vào `/assets`)

2. **Cập nhật database:**
   ```sql
   UPDATE product_images 
   SET url = 'https://images.unsplash.com/photo-...' 
   WHERE product_id = 'c6c150d3-681e-4ed7-900c-05494df4f7ba';
   ```

### Option 2: Tạo placeholder riêng cho tech products
1. **Tạo file:** `frontend/client/src/assets/product-laptop.jpg`
2. **Cập nhật code:**
   ```typescript
   import productLaptopImg from '@/assets/product-laptop.jpg';
   
   // In getPlaceholderByCategory:
   if (categorySlug.includes('laptop')) {
     return productLaptopImg;
   }
   ```

### Option 3: Tạm thời bỏ filter (Không khuyến nghị)
- Comment out `isLikelyInvalidUrl()` check
- **Rủi ro:** CORS errors trong console, hình ảnh không load được

---

## 🔍 THÔNG TIN SẢN PHẨM

**Product ID:** `c6c150d3-681e-4ed7-900c-05494df4f7ba`  
**Product Name:** MacBook Pro 14 inch M3  
**Category:** Laptop  
**Current Image URL:** `https://cdn.shop.com/macbookpro14.jpg` (CORS blocked)  
**Status:** Invalid URL → Fallback to placeholder

---

## 📝 NEXT STEPS

1. ✅ Đã xác định nguyên nhân
2. ✅ Đã cập nhật placeholder logic theo category
3. ⏳ **Cần:** Tìm và cập nhật hình ảnh MacBook hợp lệ
4. ⏳ **Hoặc:** Tạo placeholder riêng cho tech products

---

## 💡 GỢI Ý

**Nguồn hình ảnh miễn phí:**
- Unsplash: `https://unsplash.com/s/photos/macbook-pro`
- Pexels: `https://www.pexels.com/search/macbook/`
- Pixabay: `https://pixabay.com/images/search/macbook/`

**Lưu ý:** Chọn hình ảnh có license phù hợp (ví dụ: Unsplash License - free for commercial use)

