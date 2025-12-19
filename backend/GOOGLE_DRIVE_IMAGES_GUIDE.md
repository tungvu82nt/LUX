# 📸 HƯỚNG DẪN LẤY HÌNH ẢNH TỪ GOOGLE DRIVE

## 🎯 Mục Tiêu
Lấy File ID từ Google Drive để tạo direct image links cho sản phẩm điện thoại.

---

## 📋 CÁCH LẤY FILE ID

### Bước 1: Mở Google Drive Folder
Truy cập: https://drive.google.com/drive/folders/108OOHGI4BaUeeXCtzeOO_wEHlOfVMTR0

### Bước 2: Vào Từng Thư Mục Brand
Ví dụ: Mở folder **Apple**

### Bước 3: Lấy Link Cho Từng Hình
1. **Click chuột phải** vào hình ảnh
2. Chọn **"Get link"** hoặc **"Chia sẻ"**
3. Đảm bảo permission là: **"Anyone with the link"**
4. **Copy link**, ví dụ:
   ```
   https://drive.google.com/file/d/1ABC123xyz456DEF/view?usp=sharing
   ```
5. Lấy phần **FILE_ID**: `1ABC123xyz456DEF`

### Bước 4: Chuyển Đổi Sang Direct Link
Format: `https://drive.google.com/uc?export=view&id=FILE_ID`

Ví dụ:
```
https://drive.google.com/uc?export=view&id=1ABC123xyz456DEF
```

---

## 🗂️ TEMPLATE EXCEL ĐỂ GHI FILE IDs

Tạo file Excel với format sau:

| Brand   | Product Name        | File ID              | Direct Link                                           |
|---------|---------------------|----------------------|-------------------------------------------------------|
| Apple   | iPhone 15 Pro Max   | 1ABC123xyz456DEF     | https://drive.google.com/uc?export=view&id=1ABC123... |
| Apple   | iPhone 14 Pro       | 1XYZ789abc123GHI     | https://drive.google.com/uc?export=view&id=1XYZ789... |
| Samsung | Galaxy S24 Ultra    | 1DEF456ghi789JKL     | https://drive.google.com/uc?export=view&id=1DEF456... |

---

## 🚀 SAU KHI CÓ FILE IDs

### Option 1: Cập Nhật Thủ Công (Khuyến Nghị)

Chỉnh sửa file: `backend/src/scripts/phoneProducts.json`

Thêm File IDs vào mảng `images`:

```json
{
  "name": "iPhone 15 Pro Max",
  "images": [
    "https://drive.google.com/uc?export=view&id=1ABC123xyz456DEF",
    "https://drive.google.com/uc?export=view&id=1XYZ789abc123GHI"
  ]
}
```

Sau đó chạy lại:
```bash
cd backend
npm run import:phones
```

### Option 2: Import Từ Excel (Nâng Cao)

Nếu bạn có nhiều hình, tạo Excel với columns:
- Product SKU
- Image URL
- Sort Order
- Is Primary

Rồi dùng script `importProductsFromExcel.ts` để import.

---

## 📱 MAPPING SẢN PHẨM & HÌNH ẢNH

### Apple Products (2 sản phẩm)
- **iPhone 15 Pro Max** (SKU: IP15PM-256-NT)
  - Cần: 3-4 hình (front, back, side, features)
- **iPhone 14 Pro** (SKU: IP14P-128-DB)
  - Cần: 3-4 hình

### Samsung Products (2 sản phẩm)
- **Galaxy S24 Ultra** (SKU: S24U-512-TG)
  - Cần: 3-4 hình
- **Galaxy Z Fold5** (SKU: ZF5-256-PB)
  - Cần: 3-4 hình (folded, unfolded)

### Xiaomi Products (2 sản phẩm)
- **Xiaomi 14 Pro** (SKU: X14P-512-BK)
  - Cần: 3-4 hình
- **Redmi Note 13 Pro+** (SKU: RN13P-256-WH)
  - Cần: 3-4 hình

### OPPO Products (2 sản phẩm)
- **Find X7 Ultra** (SKU: FX7U-512-OB)
  - Cần: 3-4 hình
- **Reno11 Pro** (SKU: R11P-256-PG)
  - Cần: 3-4 hình

### Honor Products (2 sản phẩm)
- **Magic6 Pro** (SKU: HM6P-512-EG)
  - Cần: 3-4 hình
- **Honor 90 Pro** (SKU: H90P-256-SS)
  - Cần: 3-4 hình

---

## ⚡ SCRIPT TỰ ĐỘNG (Nếu Muốn)

Tạo file: `backend/src/scripts/addProductImages.ts`

```typescript
import { db } from '../db/index.js';
import { productImages, products } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const imageData = [
  {
    sku: 'IP15PM-256-NT',
    images: [
      'https://drive.google.com/uc?export=view&id=YOUR_FILE_ID_1',
      'https://drive.google.com/uc?export=view&id=YOUR_FILE_ID_2',
    ]
  },
  // ... thêm các sản phẩm khác
];

async function addImages() {
  for (const item of imageData) {
    // Get product by SKU
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.sku, item.sku))
      .limit(1);
      
    if (!product) continue;
    
    // Insert images
    for (let i = 0; i < item.images.length; i++) {
      await db.insert(productImages).values({
        productId: product.id,
        url: item.images[i],
        alt: `${product.name} - Image ${i + 1}`,
        sortOrder: i,
        isPrimary: i === 0, // First image is primary
      });
    }
    
    console.log(`✓ Added ${item.images.length} images for ${product.name}`);
  }
}

addImages();
```

---

## 🎨 TẠM THỜI: SỬ DỤNG PLACEHOLDER IMAGES

Trong khi chờ lấy File IDs, bạn có thể dùng placeholder images:

```
https://picsum.photos/800/1000?random=1
https://picsum.photos/800/1000?random=2
```

Hoặc dùng hình mẫu từ:
- https://via.placeholder.com/800x1000/000000/FFFFFF?text=iPhone+15+Pro
- https://placehold.co/800x1000/png

---

## 📞 HỖ TRỢ

Nếu cần giúp đỡ thêm, hãy cung cấp:
1. Screenshot Google Drive folder
2. Tên file hình bạn muốn sử dụng
3. Sản phẩm tương ứng

Tôi sẽ giúp bạn map chính xác hơn!
