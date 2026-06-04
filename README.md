# Bibbidi Accessories – Laravel 8

Hệ thống quản lý cửa hàng phụ kiện, chạy trên **PHP 8+, Laravel 8, MySQL**.

## Cài đặt

### Yêu cầu
| Phần mềm | Phiên bản |
|---|---|
| PHP | 8.0+ (khuyên dùng 8.1) |
| Composer | 2.x |
| MySQL | 5.7+ / 8.x |

### Bước 1 – Cài dependencies
```bash
composer install
```

### Bước 2 – Cấu hình môi trường
```bash
cp .env.example .env
php artisan key:generate
```
Mở `.env` và sửa thông tin database:
```
DB_DATABASE=bibbidi_store
DB_USERNAME=root
DB_PASSWORD=your_password
```

### Bước 3 – Tạo database
Tạo database `bibbidi_store` trong MySQL, rồi chạy:
```bash
php artisan migrate
php artisan db:seed
```

> `db:seed` sẽ tự động tạo 2 user **và** import toàn bộ dữ liệu mẫu từ `app.js`:
> - 40 sản phẩm (SP-00000001 → SP-00000040)
> - 40 lô hàng tồn đầu kỳ với giá vốn thực tế
> - 4 chương trình khuyến mãi (đồng giá, freeship, mua gấu tặng scrunchie, tặng sticker)
>
> Để chạy lại chỉ phần dữ liệu mẫu (không reset user):
> ```bash
> php artisan db:seed --class=StoreDataSeeder
> ```

### Bước 4 – Chạy server
```bash
php artisan serve
```
Mở trình duyệt: http://localhost:8000

---

## Tài khoản mặc định

| Role | Email | Mật khẩu |
|---|---|---|
| Admin | admin@bibbidi.com | password123 |
| Staff | staff@bibbidi.com | password123 |

---

## Cấu trúc project

```
bibbidi-laravel/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/LoginController.php   # Đăng nhập / đăng xuất
│   │   │   ├── ApiController.php          # API JSON (state + CRUD)
│   │   │   └── AppController.php          # Trang chính (auth guard)
│   │   └── Middleware/
│   └── Models/
│       ├── User.php         # Người dùng
│       └── StoreData.php    # Dữ liệu cửa hàng (JSON)
├── database/
│   ├── migrations/
│   │   ├── ..._create_users_table.php
│   │   └── ..._create_store_data_table.php
│   └── seeders/
│       ├── DatabaseSeeder.php
│       └── UserSeeder.php         # Tạo admin + staff
├── public/
│   ├── app.js       # Frontend JS (sync với API)
│   ├── styles.css   # CSS gốc
│   └── assets/      # Logo
├── resources/views/
│   ├── auth/login.blade.php   # Trang đăng nhập
│   └── app.blade.php          # Trang chính (SPA shell)
└── routes/
    ├── web.php   # GET /, GET/POST /login, POST /logout
    └── api.php   # /api/state, /api/products, /api/orders, ...
```

## API Endpoints

Tất cả đều yêu cầu đăng nhập (session cookie).

| Method | URL | Mô tả |
|---|---|---|
| GET | `/api/state` | Lấy toàn bộ dữ liệu cửa hàng |
| POST | `/api/state` | Lưu toàn bộ dữ liệu |
| GET/POST/PUT/DELETE | `/api/products/{id?}` | CRUD sản phẩm |
| GET/POST/PUT/DELETE | `/api/customers/{id?}` | CRUD khách hàng |
| GET/POST/PUT/DELETE | `/api/orders/{id?}` | CRUD đơn hàng |
| GET/POST/PUT/DELETE | `/api/batches/{id?}` | CRUD lô hàng |
| GET/POST/PUT/DELETE | `/api/promotions/{id?}` | CRUD khuyến mãi |

## Database Schema

```sql
-- users
id, name, email, password, role (admin|staff), remember_token, timestamps

-- store_data
id, user_id (FK → users), data (LONGTEXT JSON), timestamps
```

Mỗi user có 1 bản ghi `store_data` riêng, lưu toàn bộ dữ liệu dưới dạng JSON
(products, customers, orders, batches, promotions).
