<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <title>Bibbidi Accessories - Quản lý cửa hàng</title>
    <script>
      try {
        if (localStorage.getItem("guppy-theme-mode-v1") === "dark") {
          document.documentElement.dataset.theme = "dark";
        }
      } catch (e) {}
    </script>
    <link rel="stylesheet" href="/styles.css" />
    <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js" defer></script>
    <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js" defer></script>
    <script src="/app.js" defer></script>
  </head>
  <body class="app-booting">
    <div id="bootLoader" class="boot-loader" aria-live="polite">
      <div class="spinner"></div>
      <span>Đang tải dữ liệu...</span>
    </div>
    <div class="app-shell">
      <div class="sidebar-backdrop" id="sidebarBackdrop" aria-hidden="true"></div>
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-head">
          <div class="brand">
            <img
              class="brand-logo"
              src="/assets/logo final 1.png"
              alt="Logo Bibbidi Accessories"
              onerror="this.style.display='none'"
            />
            <span>Bibbidi Accessories</span>
          </div>
          <button type="button" id="sidebarCollapseBtn" class="sidebar-toggle-btn" title="Ẩn menu" aria-label="Ẩn menu">
            <span aria-hidden="true">◀</span>
          </button>
        </div>
        <nav class="menu">
          <button class="menu-item active tab" data-tab="overview" title="Tổng quan">
            <span class="menu-icon" aria-hidden="true">📊</span>
            <span class="menu-label">Tổng quan</span>
          </button>
          <button class="menu-item tab" data-tab="orders" title="Đơn hàng">
            <span class="menu-icon" aria-hidden="true">🛒</span>
            <span class="menu-label">Đơn hàng</span>
          </button>
          <button class="menu-item tab" data-tab="inventory" title="Tồn kho / Lô">
            <span class="menu-icon" aria-hidden="true">🏷️</span>
            <span class="menu-label">Tồn kho / Lô</span>
          </button>
          <button class="menu-item tab" data-tab="products" title="Sản phẩm">
            <span class="menu-icon" aria-hidden="true">📦</span>
            <span class="menu-label">Sản phẩm</span>
          </button>
          <button class="menu-item tab" data-tab="customers" title="Khách hàng">
            <span class="menu-icon" aria-hidden="true">👥</span>
            <span class="menu-label">Khách hàng</span>
          </button>
          <div class="menu-divider" aria-hidden="true"></div>
          <button class="menu-item tab" data-tab="settings" title="Cài đặt">
            <span class="menu-icon" aria-hidden="true">⚙️</span>
            <span class="menu-label">Cài đặt</span>
          </button>
        </nav>

        {{-- User info & logout in sidebar --}}
        <div class="sidebar-user">
          <div class="sidebar-user-info">
            <span class="sidebar-user-avatar" aria-hidden="true">👤</span>
            <span class="sidebar-user-name">{{ $user->name }}</span>
            <span class="sidebar-user-role">{{ $user->role === 'admin' ? 'Quản trị viên' : 'Nhân viên' }}</span>
          </div>
          <form method="POST" action="/logout" style="margin:0">
            @csrf
            <button type="submit" class="sidebar-logout-btn" title="Đăng xuất">⏻</button>
          </form>
        </div>
      </aside>

      <main class="main-content">
        <header class="topbar">
          <div class="topbar-left">
            <button type="button" id="sidebarExpandBtn" class="sidebar-toggle-btn topbar-menu-btn" title="Mở menu điều hướng" aria-label="Mở menu điều hướng" hidden>
              <span class="topbar-menu-icon" aria-hidden="true">☰</span>
            </button>
            <div class="topbar-titles">
              <h1 id="topbarTitle">Dashboard Quản lý đơn hàng</h1>
              <p class="topbar-subtitle" id="topbarSubtitle" hidden></p>
            </div>
          </div>
          <div class="topbar-actions">
            <input
              id="overviewGlobalSearch"
              class="topbar-search topbar-overview-only"
              type="search"
              placeholder="Tìm kiếm..."
            />
            <button type="button" id="overviewReportBtn" class="btn-muted topbar-overview-only">📄 Báo cáo</button>
            <div class="topbar-period-filter">
              <label class="topbar-month-label" for="monthScope">Thời gian</label>
              <select id="monthScope">
                <option value="all">Tất cả thời gian</option>
                <option value="month">Theo tháng</option>
              </select>
              <input id="monthFilter" type="month" hidden />
            </div>
          </div>
        </header>

        <section class="tab-content active" id="overview">
          <section class="overview-stats cards overview-kpi-grid" id="dashboardKpiGrid"></section>

          <section class="overview-grid">
            <article class="panel overview-chart-panel">
              <div class="panel-head panel-head-chart">
                <h2>Doanh thu &amp; Lợi nhuận</h2>
              </div>
              <div id="overviewRevenueChart" class="overview-chart-host"></div>
            </article>
            <article class="panel overview-donut-panel">
              <div class="panel-head panel-head-chart">
                <h2>Tồn kho theo danh mục</h2>
              </div>
              <div class="category-panel-layout">
                <div class="category-panel-main">
                  <div id="overviewCategoryChart" class="overview-category-chart-host"></div>
                </div>
                <aside class="category-panel-aside">
                  <div id="overviewCategoryLegend" class="category-legend-stack"></div>
                </aside>
              </div>
            </article>
            <article class="panel overview-recent-panel">
              <div class="panel-head">
                <h2>Đơn hàng gần đây</h2>
                <button type="button" class="inline-link-btn" id="overviewViewAllOrders">Xem tất cả</button>
              </div>
              <div id="overviewRecentOrders" class="overview-recent-list"></div>
            </article>
          </section>

          <article class="panel overview-best-panel">
            <div class="product-list-head">
              <h2>Sản phẩm bán chạy</h2>
              <div class="product-list-actions">
                <button type="button" id="overviewBestExportBtn" class="btn-muted">📄 Xuất Excel</button>
              </div>
            </div>
            <div class="table-wrap overview-best-table-wrap">
              <table class="overview-best-table">
                <colgroup>
                  <col class="overview-best-col-rank" />
                  <col class="overview-best-col-product" />
                  <col class="overview-best-col-category" />
                  <col class="overview-best-col-qty" />
                  <col class="overview-best-col-revenue" />
                  <col class="overview-best-col-stock" />
                </colgroup>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Sản phẩm</th>
                    <th>Loại</th>
                    <th>Đã bán</th>
                    <th>Doanh thu</th>
                    <th>Tồn kho</th>
                  </tr>
                </thead>
                <tbody id="overviewBestProducts"></tbody>
              </table>
            </div>
            <div class="product-pagination">
              <span id="overviewBestPaginationInfo">Hiển thị 0 đến 0 của 0 sản phẩm</span>
              <div class="product-pagination-controls">
                <select id="overviewBestPageSize">
                  <option value="10">10 / trang</option>
                  <option value="20">20 / trang</option>
                </select>
                <button type="button" id="overviewBestPrevPage" class="btn-muted page-btn" disabled>‹</button>
                <span id="overviewBestPageIndicator">1 / 1</span>
                <button type="button" id="overviewBestNextPage" class="btn-muted page-btn" disabled>›</button>
              </div>
            </div>
          </article>
        </section>

        <section class="tab-content" id="products">
          <section class="cards product-kpi-cards" id="productDashboard"></section>

          <div class="panel" id="productFormPanel">
            <h2>Thêm sản phẩm</h2>
            <form id="productForm" class="product-form-grid">
              <label class="field-label">
                <span>Tên sản phẩm <b>*</b></span>
                <input name="name" placeholder="Nhập tên sản phẩm" required />
              </label>
              <label class="field-label">
                <span>Loại <b>*</b></span>
                <select name="category" required>
                  <option value="">Chọn loại</option>
                  <option value="scrunchie">Scrunchie</option>
                  <option value="móc khóa">Móc khóa</option>
                  <option value="khác">Khác</option>
                </select>
              </label>
              <label class="field-label">
                <span>Đơn vị <b>*</b></span>
                <select name="unit" required>
                  <option value="">Chọn đơn vị</option>
                  <option value="con">Con</option>
                  <option value="cái">Cái</option>
                  <option value="hộp">Hộp</option>
                  <option value="gói">Gói</option>
                </select>
              </label>
              <label class="field-label">
                <span>Giá bán (VND) <b>*</b></span>
                <input name="price" type="number" min="0" placeholder="Nhập giá bán" required />
              </label>
              <p class="product-form-hint">Giá vốn quản lý theo từng lô tại tab Tồn kho / Lô.</p>
              <label class="field-label">
                <span>Tồn kho <b>*</b></span>
                <input name="openingStock" type="number" min="0" placeholder="Nhập số lượng tồn kho" required />
              </label>
              <label class="field-label product-image-field">
                <span>Hình ảnh sản phẩm</span>
                <div class="product-img-row">
                  <label class="product-img-file-btn btn-muted">
                    📷 Chọn ảnh
                    <input type="file" id="productImageFile" accept="image/*" hidden />
                  </label>
                  <input id="productImageUrl" type="url" placeholder="Hoặc dán URL ảnh..." class="product-img-url-input" />
                </div>
                <input type="hidden" name="image" id="productImageData" />
                <div id="productImagePreview" class="product-img-preview" hidden></div>
              </label>
              <div class="product-form-actions">
                <button type="submit" class="submit-btn">💾 Lưu sản phẩm</button>
                <button type="reset" class="btn-muted">Làm mới</button>
              </div>
            </form>
          </div>
          <div class="panel" id="productListPanel">
            <div class="product-list-head">
              <h2>Danh sách sản phẩm</h2>
              <div class="product-list-actions">
                <div class="bulk-actions-wrap">
                  <button type="button" id="productBulkMenuBtn" class="btn-muted bulk-toggle-btn" aria-expanded="false" aria-haspopup="true">
                    Thao tác hàng loạt ▾
                  </button>
                  <div id="productBulkMenu" class="bulk-menu">
                    <button type="button" data-bulk="export-selected">Xuất Excel đã chọn</button>
                    <button type="button" data-bulk="delete-selected" class="danger-text">Xóa đã chọn</button>
                  </div>
                </div>
                <button type="button" id="exportProductsBtn" class="btn-muted">📄 Xuất Excel</button>
                <button type="button" id="importProductsBtn" class="submit-btn compact-btn">📥 Nhập sản phẩm</button>
              </div>
            </div>
            <div class="product-toolbar">
              <input id="productSearch" type="search" placeholder="Tìm theo tên, mã sản phẩm..." />
              <select id="productCategoryFilter">
                <option value="">Loại: Tất cả</option>
                <option value="scrunchie">Scrunchie</option>
                <option value="móc khóa">Móc khóa</option>
                <option value="khác">Khác</option>
              </select>
              <select id="productStatusFilter">
                <option value="">Trạng thái: Tất cả</option>
                <option value="in-stock">Còn hàng</option>
                <option value="low-stock">Sắp hết hàng</option>
                <option value="out-stock">Hết hàng</option>
              </select>
              <select id="productSort">
                <option value="newest">Sắp xếp: Mới nhất</option>
                <option value="name-asc">Tên A → Z</option>
                <option value="stock-desc">Tồn kho cao → thấp</option>
                <option value="price-desc">Giá bán cao → thấp</option>
                <option value="profit-desc">Lợi nhuận cao → thấp</option>
              </select>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th class="col-check"><input type="checkbox" id="productSelectAll" title="Chọn tất cả trang này" /></th>
                    <th class="col-img">Ảnh</th>
                    <th>Tên</th>
                    <th>Mã sản phẩm</th>
                    <th>Loại</th>
                    <th>Đơn vị</th>
                    <th>Giá bán</th>
                    <th>Giá vốn (BQ lô)</th>
                    <th>Lợi nhuận</th>
                    <th>Tồn kho</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="productTable"></tbody>
              </table>
            </div>
            <div class="product-pagination">
              <span id="productPaginationInfo">Hiển thị 0 đến 0 của 0 sản phẩm</span>
              <div class="product-pagination-controls">
                <select id="productPageSize">
                  <option value="10">10 / trang</option>
                  <option value="20">20 / trang</option>
                  <option value="30">30 / trang</option>
                </select>
                <button type="button" id="productPrevPage" class="btn-muted page-btn" disabled>‹</button>
                <span id="productPageIndicator">1</span>
                <button type="button" id="productNextPage" class="btn-muted page-btn" disabled>›</button>
              </div>
            </div>
          </div>
        </section>

        <section class="tab-content" id="customers">
          <section class="cards customer-kpi-cards" id="customerDashboard"></section>

          <div class="customer-type-tabs">
            <button type="button" class="customer-type-tab active" data-customer-type="customer">Khách hàng</button>
            <button type="button" class="customer-type-tab" data-customer-type="supplier">Nhà cung cấp</button>
          </div>

          <div class="panel" id="customerFormPanel">
            <h2>Thêm đối tượng</h2>
            <form id="customerForm" class="product-form-grid">
              <label class="field-label">
                <span>Tên khách hàng <b>*</b></span>
                <input name="name" placeholder="Nhập tên" required />
              </label>
              <label class="field-label">
                <span>Số điện thoại <b>*</b></span>
                <input name="phone" placeholder="Nhập SĐT" required />
              </label>
              <label class="field-label">
                <span>Địa chỉ</span>
                <input name="address" placeholder="Nhập địa chỉ" />
              </label>
              <label class="field-label">
                <span>Nguồn</span>
                <select name="source">
                  <option value="facebook">Facebook</option>
                  <option value="zalo">Zalo</option>
                  <option value="ads">Ads</option>
                  <option value="website">Website</option>
                  <option value="gioi-thieu">Giới thiệu</option>
                  <option value="khac">Khác</option>
                </select>
              </label>
              <label class="field-label">
                <span>Email</span>
                <input name="email" type="email" placeholder="email@example.com" />
              </label>
              <label class="field-label">
                <span>Ghi chú</span>
                <input name="note" placeholder="Ghi chú (nếu có)" />
              </label>
              <div class="product-form-actions">
                <button type="submit" class="submit-btn">💾 Lưu</button>
                <button type="reset" class="btn-muted">Làm mới</button>
              </div>
            </form>
          </div>

          <div class="panel" id="customerListPanel">
            <div class="product-list-head">
              <h2 id="customerListTitle">Danh sách khách hàng</h2>
              <div class="product-list-actions">
                <div class="bulk-actions-wrap">
                  <button type="button" id="customerBulkMenuBtn" class="btn-muted bulk-toggle-btn" aria-expanded="false" aria-haspopup="true">
                    Thao tác hàng loạt ▾
                  </button>
                  <div id="customerBulkMenu" class="bulk-menu">
                    <button type="button" data-bulk="export-selected">Xuất Excel đã chọn</button>
                    <button type="button" data-bulk="delete-selected" class="danger-text">Xóa đã chọn</button>
                  </div>
                </div>
                <button type="button" id="exportCustomersBtn" class="btn-muted">📄 Xuất Excel</button>
                <button type="button" id="importCustomersBtn" class="submit-btn compact-btn">📥 Nhập khách hàng</button>
              </div>
            </div>
            <div class="product-toolbar">
              <input id="customerSearch" type="search" placeholder="Tìm theo tên, SĐT, mã KH..." />
              <select id="customerSourceFilter">
                <option value="">Nguồn: Tất cả</option>
                <option value="facebook">Facebook</option>
                <option value="zalo">Zalo</option>
                <option value="ads">Ads</option>
                <option value="website">Website</option>
                <option value="gioi-thieu">Giới thiệu</option>
                <option value="khac">Khác</option>
              </select>
              <select id="customerSort">
                <option value="newest">Sắp xếp: Mới nhất</option>
                <option value="name-asc">Tên A → Z</option>
                <option value="purchase-desc">Tổng mua cao → thấp</option>
                <option value="order-desc">Đơn gần nhất</option>
              </select>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th class="col-check"><input type="checkbox" id="customerSelectAll" title="Chọn tất cả trang này" /></th>
                    <th>Tên</th>
                    <th>Mã KH</th>
                    <th>Loại</th>
                    <th>Nguồn</th>
                    <th>SĐT</th>
                    <th>Địa chỉ</th>
                    <th>Tổng mua</th>
                    <th>Đơn gần nhất</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="customerTable"></tbody>
              </table>
            </div>
            <div class="product-pagination">
              <span id="customerPaginationInfo">Hiển thị 0 đến 0 của 0 đối tượng</span>
              <div class="product-pagination-controls">
                <select id="customerPageSize">
                  <option value="10">10 / trang</option>
                  <option value="20">20 / trang</option>
                  <option value="30">30 / trang</option>
                </select>
                <button type="button" id="customerPrevPage" class="btn-muted page-btn" disabled>‹</button>
                <span id="customerPageIndicator">1</span>
                <button type="button" id="customerNextPage" class="btn-muted page-btn" disabled>›</button>
              </div>
            </div>
          </div>
        </section>

        <section class="tab-content" id="settings">
          <div class="panel settings-panel">
            <h2>Giao diện</h2>
            <p class="settings-desc">Chọn chế độ hiển thị cho toàn bộ hệ thống.</p>
            <div class="settings-theme-options" role="radiogroup" aria-label="Chế độ giao diện">
              <label class="settings-theme-card">
                <input type="radio" name="themeMode" value="light" checked />
                <span class="settings-theme-preview settings-theme-preview-light" aria-hidden="true"></span>
                <span class="settings-theme-label">Sáng (Light)</span>
              </label>
              <label class="settings-theme-card">
                <input type="radio" name="themeMode" value="dark" />
                <span class="settings-theme-preview settings-theme-preview-dark" aria-hidden="true"></span>
                <span class="settings-theme-label">Tối (Dark)</span>
              </label>
            </div>
          </div>

          <div class="panel settings-panel" id="promoProgramPanel">
            <h2>Chương trình khuyến mãi</h2>
            <p class="settings-desc">Tạo và quản lý chương trình ưu đãi.</p>
            <form id="promoForm" class="product-form-grid">
              <label class="field-label">
                <span>Tên chương trình <b>*</b></span>
                <input name="name" placeholder="VD: Sale hè 2026" required />
              </label>
              <label class="field-label">
                <span>Loại khuyến mãi <b>*</b></span>
                <select name="type" id="promoTypeSelect" required>
                  <option value="percent">Giảm theo %</option>
                  <option value="fixed">Giảm số tiền cố định (VND)</option>
                  <option value="buy_x_get_y">Mua X tặng Y</option>
                  <option value="flat_price">Đồng giá</option>
                  <option value="freeship">Miễn phí ship</option>
                  <option value="gift">Quà tặng kèm</option>
                </select>
              </label>
              <label class="field-label" id="promoValueGroup">
                <span id="promoValueLabelText">Giá trị giảm (%) <b>*</b></span>
                <input name="value" id="promoValueInput" type="number" min="0" step="0.1" placeholder="VD: 10" required />
              </label>
              <label class="field-label" id="promoBuyQtyGroup" hidden>
                <span>Mua số lượng (X) <b>*</b></span>
                <input name="buyQty" type="number" min="1" value="2" />
              </label>
              <label class="field-label" id="promoGetQtyGroup" hidden>
                <span>Tặng số lượng (Y) <b>*</b></span>
                <input name="getQty" type="number" min="1" value="1" />
              </label>
              <label class="field-label">
                <span>Đơn hàng tối thiểu (VND)</span>
                <input name="minOrderAmount" type="number" min="0" value="0" placeholder="0 = không yêu cầu" />
              </label>
              <label class="field-label">
                <span>Ngày bắt đầu</span>
                <input name="startDate" type="date" />
              </label>
              <label class="field-label">
                <span>Ngày kết thúc</span>
                <input name="endDate" type="date" />
              </label>
              <label class="field-label promo-note-field">
                <span>Ghi chú</span>
                <input name="note" placeholder="Mô tả thêm (tuỳ chọn)" />
              </label>
              <div class="product-form-actions">
                <button type="submit" class="submit-btn" id="promoSubmitBtn">💾 Lưu chương trình</button>
                <button type="button" class="btn-muted" id="promoCancelBtn" hidden>Hủy chỉnh sửa</button>
                <button type="reset" class="btn-muted">Làm mới</button>
              </div>
            </form>
            <div id="promoList" class="promo-list"></div>
          </div>

          {{-- Account info panel --}}
          <div class="panel settings-panel">
            <h2>Tài khoản</h2>
            <p class="settings-desc">Thông tin người dùng đang đăng nhập.</p>
            <div style="display:flex;align-items:center;gap:14px;padding:10px 0">
              <div style="width:46px;height:46px;border-radius:50%;background:#e0e7ff;display:flex;align-items:center;justify-content:center;font-size:22px">👤</div>
              <div>
                <div style="font-weight:700;font-size:15px;color:#0f172a">{{ $user->name }}</div>
                <div style="font-size:13px;color:#64748b">{{ $user->email }}</div>
                <div style="font-size:12px;color:#94a3b8;margin-top:2px">{{ $user->role === 'admin' ? 'Quản trị viên' : 'Nhân viên' }}</div>
              </div>
            </div>
            <form method="POST" action="/logout" style="margin-top:16px">
              @csrf
              <button type="submit" style="padding:8px 20px;border-radius:8px;background:#fee2e2;color:#dc2626;border:none;font-weight:600;cursor:pointer;font-size:13px">
                ⏻ Đăng xuất
              </button>
            </form>
          </div>
        </section>

        <section class="tab-content" id="orders">
          <section class="order-layout">
            <div class="order-create-column">
            <article class="panel order-create-panel">
              <h2 class="order-create-title">Tạo đơn hàng</h2>
              <div class="order-section order-general-area">
                <h3 class="order-section-title">1. Thông tin chung</h3>
                <form id="orderForm" class="order-general-grid">
                  <label class="field-label">
                    <span>Loại đơn <b>*</b></span>
                    <select name="type" required>
                      <option value="sale">Đơn bán</option>
                      <option value="purchase">Đơn nhập</option>
                    </select>
                  </label>
                  <label class="field-label">
                    <span>Trạng thái</span>
                    <select name="status">
                      <option value="draft">Mới</option>
                      <option value="shipping">Đang giao</option>
                      <option value="done">Hoàn thành</option>
                      <option value="cancelled">Đã hủy</option>
                    </select>
                  </label>
                  <label class="field-label">
                    <span>Thanh toán</span>
                    <select name="paymentMethod">
                      <option value="cash">Tiền mặt</option>
                      <option value="bank">Chuyển khoản</option>
                    </select>
                  </label>
                  <label class="field-label">
                    <span>Ngày tạo <b>*</b></span>
                    <input id="orderDate" name="orderDate" type="date" required />
                  </label>
                  <label class="field-label order-customer-combobox product-search-combobox" id="orderCustomerCombobox">
                    <span>Khách lẻ / Khách hàng / NCC</span>
                    <div class="combobox-wrap">
                      <input type="text" id="orderCustomerSearch" class="combobox-search-input" autocomplete="off" placeholder="Tìm theo tên, SĐT, mã khách..." />
                      <input type="hidden" name="customerId" id="orderCustomerId" value="" />
                      <button type="button" class="combobox-clear" id="orderCustomerClear" title="Xóa chọn" hidden>×</button>
                      <ul class="combobox-list" id="orderCustomerList" role="listbox" hidden></ul>
                    </div>
                  </label>
                  <label class="field-label">
                    <span>Người tạo</span>
                    <input id="orderCreatedBy" name="createdBy" value="{{ $user->name }}" placeholder="Người tạo" />
                  </label>
                  <label class="field-label">
                    <span>Đơn vị vận chuyển</span>
                    <select id="orderShippingCarrier" name="shippingCarrier">
                      <option value="">Chọn đơn vị</option>
                    </select>
                  </label>
                  <label class="field-label">
                    <span>Phí vận chuyển</span>
                    <input id="orderShippingFee" name="shippingFee" type="number" min="0" value="0" placeholder="0" />
                  </label>
                  <label class="field-label">
                    <span>Chương trình KM</span>
                    <select id="orderPromoSelect">
                      <option value="">Không áp dụng</option>
                    </select>
                  </label>
                  <label class="field-label">
                    <span>Ghi chú đơn hàng</span>
                    <input id="orderNote" type="text" maxlength="500" placeholder="Ghi chú (nếu có)..." />
                  </label>
                </form>
              </div>

              <div class="order-section">
                <h3 class="order-section-title">2. Thêm sản phẩm vào đơn</h3>
                <form id="orderItemForm" class="order-item-labeled-grid">
                  <div class="field-label order-item-product product-search-combobox" id="orderProductCombobox">
                    <span>Sản phẩm <b>*</b></span>
                    <div class="combobox-wrap">
                      <input type="text" id="orderProductSearch" class="combobox-search-input" autocomplete="off" placeholder="Tìm theo tên hoặc mã SKU..." />
                      <input type="hidden" name="productId" id="orderProductId" value="" />
                      <button type="button" class="combobox-clear" id="orderProductClear" title="Xóa chọn" hidden>×</button>
                      <ul class="combobox-list" id="orderProductList" role="listbox" hidden></ul>
                    </div>
                  </div>
                  <div class="order-item-row">
                    <div class="order-item-metrics">
                      <label class="field-label">
                        <span>Số lượng <b>*</b></span>
                        <input name="quantity" type="number" min="1" value="1" placeholder="VD: 2" required />
                      </label>
                      <label class="field-label">
                        <span>Đơn vị</span>
                        <input name="unit" type="text" readonly class="input-readonly" placeholder="Tự điền" />
                      </label>
                      <label class="field-label">
                        <span>Giá vốn (từ lô)</span>
                        <input name="unitCost" type="number" min="0" value="0" readonly class="input-readonly" placeholder="Chọn lô / phân bổ" title="Giá vốn lấy từ lô đã chọn bên dưới" />
                      </label>
                      <label class="field-label">
                        <span>Giá bán <b>*</b></span>
                        <input name="unitPrice" type="number" min="0" value="0" placeholder="VNĐ / SP" required />
                      </label>
                      <label class="field-label">
                        <span>Chiết khấu %</span>
                        <input name="discountPct" type="number" min="0" max="100" value="0" placeholder="0–100" />
                      </label>
                    </div>
                    <div class="field-label order-item-submit">
                      <span class="order-item-submit-label" aria-hidden="true">Thêm</span>
                      <button type="submit" class="submit-btn order-add-btn">+ Thêm vào đơn</button>
                    </div>
                  </div>
                </form>
                <div id="orderBatchPanel" class="order-batch-panel" aria-live="polite"></div>
              </div>

              <div class="order-section order-section-table">
                <h3 class="order-section-title">3. Sản phẩm trong đơn</h3>
                <div class="table-wrap">
                  <table class="order-lines-table">
                    <thead>
                      <tr>
                        <th>Sản phẩm</th><th>SKU</th><th>Lô</th><th>Tồn kho</th>
                        <th>SL</th><th>Giá vốn</th><th>Giá bán</th><th>CK %</th>
                        <th>Thành tiền</th><th>Lợi nhuận</th><th></th>
                      </tr>
                    </thead>
                    <tbody id="orderItemsTable"></tbody>
                    <tfoot id="orderItemsTableFoot"></tfoot>
                  </table>
                </div>
              </div>

              <div class="product-form-actions order-builder-actions">
                <button id="saveOrderBtn" type="button" class="submit-btn">💾 Lưu đơn</button>
                <button id="saveOrderDraftBtn" type="button" class="btn-muted">Lưu nháp</button>
                <button id="resetOrderBuilderBtn" type="button" class="btn-muted">Làm mới</button>
              </div>
            </article>
            </div>

            <aside class="order-side-column">
              <div class="panel order-side-panel">
                <section class="cards order-kpi-cards order-kpi-sidebar" id="orderDashboard"></section>
                <div class="order-summary-block order-summary-area">
                  <h2>Tóm tắt đơn hàng</h2>
                  <div id="orderSummaryCards" class="order-summary-list"></div>
                  <p class="order-summary-formula">Lợi nhuận = Doanh thu − Giá vốn (đã gồm phí ship trong doanh thu).</p>
                </div>
              </div>
            </aside>
          </section>

          <div class="panel" id="orderHistoryPanel">
            <div class="product-list-head order-history-head">
              <h2>Lịch sử đơn hàng</h2>
              <div class="product-list-actions order-history-head-actions">
                <div class="bulk-actions-wrap">
                  <button type="button" id="orderBulkMenuBtn" class="btn-muted bulk-toggle-btn" aria-expanded="false" aria-haspopup="true">
                    Thao tác hàng loạt ▾
                  </button>
                  <div id="orderBulkMenu" class="bulk-menu">
                    <button type="button" data-bulk="export-selected">Xuất Excel đã chọn</button>
                    <button type="button" data-bulk="complete-selected">Hoàn thành đã chọn</button>
                    <button type="button" data-bulk="delete-selected" class="danger-text">Xóa đã chọn</button>
                  </div>
                </div>
                <button type="button" id="exportOrdersBtn" class="btn-muted">📄 Xuất Excel</button>
              </div>
            </div>
            <div class="order-history-toolbar">
              <input id="orderHistorySearch" type="search" placeholder="Tìm theo mã đơn, đối tác..." />
              <div class="order-history-period-field">
                <select id="orderHistoryScope" aria-label="Thời gian">
                  <option value="all">Thời gian: Tất cả thời gian</option>
                  <option value="day">Thời gian: Theo ngày</option>
                  <option value="week">Thời gian: Theo tuần</option>
                  <option value="month">Thời gian: Theo tháng</option>
                  <option value="quarter">Thời gian: Theo quý</option>
                </select>
                <input id="orderHistoryDayFilter" type="date" hidden />
                <input id="orderHistoryWeekFilter" type="week" hidden />
                <input id="orderHistoryMonthFilter" type="month" hidden />
                <input id="orderHistoryYearFilter" type="number" class="order-history-year-input" min="2000" max="2100" hidden />
                <select id="orderHistoryQuarterFilter" hidden>
                  <option value="1">Q1</option><option value="2">Q2</option>
                  <option value="3">Q3</option><option value="4">Q4</option>
                </select>
              </div>
              <select id="orderHistoryStatusFilter">
                <option value="">Trạng thái: Tất cả</option>
                <option value="draft">Mới</option>
                <option value="shipping">Đang giao</option>
                <option value="done">Hoàn thành</option>
                <option value="cancelled">Đã hủy</option>
              </select>
              <select id="orderHistoryTypeFilter">
                <option value="">Loại đơn: Tất cả</option>
                <option value="sale">Đơn bán</option>
                <option value="purchase">Đơn nhập</option>
              </select>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th class="col-check"><input type="checkbox" id="orderSelectAll" title="Chọn tất cả trang này" /></th>
                    <th>Mã đơn</th><th>Ngày</th><th>Loại</th><th>Đối tác</th>
                    <th>Số SP</th><th>Giá vốn</th><th>Doanh thu</th><th>Lợi nhuận</th>
                    <th>Trạng thái</th><th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="orderTable"></tbody>
              </table>
            </div>
            <div class="product-pagination">
              <span id="orderPaginationInfo">Hiển thị 0 đến 0 của 0 đơn</span>
              <div class="product-pagination-controls">
                <select id="orderPageSize">
                  <option value="10">10 / trang</option>
                  <option value="20">20 / trang</option>
                  <option value="30">30 / trang</option>
                </select>
                <button type="button" id="orderPrevPage" class="btn-muted page-btn" disabled>‹</button>
                <span id="orderPageIndicator">1</span>
                <button type="button" id="orderNextPage" class="btn-muted page-btn" disabled>›</button>
              </div>
            </div>
          </div>
        </section>

        <section class="tab-content" id="inventory">
          <section class="inventory-kpi-grid" id="inventoryDashboard"></section>

          <div class="panel" id="inventoryBatchFormPanel">
            <h2>Nhập lô mới</h2>
            <form id="inventoryCreateBatchForm" class="product-form-grid inventory-batch-form">
              <label class="field-label">
                <span>Sản phẩm <b>*</b></span>
                <select name="productId" id="inventoryCreateBatchProduct" required>
                  <option value="">Chọn sản phẩm</option>
                </select>
              </label>
              <label class="field-label">
                <span>Kho</span>
                <select name="warehouse">
                  <option value="main">Kho chính</option>
                  <option value="secondary">Kho phụ</option>
                </select>
              </label>
              <label class="field-label">
                <span>Ngày nhập <b>*</b></span>
                <input name="receivedAt" type="date" required />
              </label>
              <label class="field-label">
                <span>Số lượng <b>*</b></span>
                <input name="quantity" type="number" min="1" step="1" value="1" required />
              </label>
              <label class="field-label">
                <span>Giá vốn (VND) <b>*</b></span>
                <input name="unitCost" type="number" min="0" step="1000" value="0" required />
              </label>
              <label class="field-label">
                <span>Ghi chú</span>
                <input name="note" type="text" placeholder="Ghi chú lô hàng (tuỳ chọn)" />
              </label>
              <div class="product-form-actions wide">
                <button type="submit" class="submit-btn">💾 Lưu lô</button>
                <button type="reset" class="btn-muted">Làm mới</button>
              </div>
            </form>
          </div>

          <div class="inventory-layout">
            <div class="inventory-main">
              <div class="panel inventory-table-panel">
                <div class="inventory-table-head">
                  <h3 class="inventory-table-title">Danh sách lô hàng</h3>
                  <div class="inventory-table-actions">
                    <button type="button" id="inventoryExportBtn" class="btn-muted">📄 Xuất Excel</button>
                    <button type="button" id="inventoryImportBtn" class="btn-muted">📥 Import Excel</button>
                    <button type="button" id="inventoryPrintBtn" class="btn-muted">🏷️ In mã lô</button>
                  </div>
                </div>
                <div class="inventory-list-filters">
                  <div class="inventory-filter-row inventory-filter-row-primary">
                    <input id="inventorySearch" type="search" class="inventory-search-input" placeholder="Tìm theo mã lô, tên sản phẩm, SKU..." />
                    <div class="inventory-period-field">
                      <select id="inventoryPeriodScope" aria-label="Thời gian">
                        <option value="all">Thời gian: Tất cả thời gian</option>
                        <option value="day">Thời gian: Theo ngày</option>
                        <option value="week">Thời gian: Theo tuần</option>
                        <option value="month">Thời gian: Theo tháng</option>
                        <option value="quarter">Thời gian: Theo quý</option>
                      </select>
                      <input id="inventoryPeriodDayFilter" type="date" hidden />
                      <input id="inventoryPeriodWeekFilter" type="week" hidden />
                      <input id="inventoryPeriodMonthFilter" type="month" hidden />
                      <input id="inventoryPeriodYearFilter" type="number" class="inventory-period-year-input" min="2000" max="2100" hidden />
                      <select id="inventoryPeriodQuarterFilter" hidden>
                        <option value="1">Q1</option><option value="2">Q2</option>
                        <option value="3">Q3</option><option value="4">Q4</option>
                      </select>
                    </div>
                  </div>
                  <div class="inventory-filter-row inventory-filter-row-secondary">
                    <select id="inventoryCategoryFilter" aria-label="Danh mục"><option value="">Danh mục</option></select>
                    <select id="inventoryWarehouseFilter" aria-label="Kho">
                      <option value="">Kho</option>
                      <option value="main">Kho chính</option>
                      <option value="secondary">Kho phụ</option>
                    </select>
                    <select id="inventoryStatusFilter" aria-label="Trạng thái">
                      <option value="">Trạng thái</option>
                      <option value="in_stock">Còn hàng</option>
                      <option value="low">Sắp hết</option>
                      <option value="near_expiry">Gần hết hạn</option>
                      <option value="out">Đã hết</option>
                    </select>
                    <div class="inventory-filter-checks">
                      <label class="inventory-check"><input type="checkbox" id="inventoryOnlyAvailable" /> Chỉ còn hàng</label>
                      <label class="inventory-check"><input type="checkbox" id="inventoryNearExpiry" /> Sắp hết hạn</label>
                    </div>
                  </div>
                </div>
                <div class="table-wrap inventory-table-wrap">
                  <table class="inventory-table">
                    <thead>
                      <tr>
                        <th>Mã lô</th><th>Sản phẩm</th><th>SKU</th><th>Danh mục</th>
                        <th>Kho</th><th>Ngày nhập</th><th>Giá vốn</th>
                        <th>Tồn còn / Ban đầu</th><th>Trạng thái</th><th>Ghi chú</th><th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody id="inventoryTable"></tbody>
                  </table>
                </div>
                <div class="product-pagination inventory-pagination">
                  <span id="inventoryPaginationInfo">Hiển thị 0 đến 0 của 0 lô</span>
                  <div class="product-pagination-controls">
                    <select id="inventoryPageSize">
                      <option value="10">10 / trang</option>
                      <option value="20">20 / trang</option>
                      <option value="30">30 / trang</option>
                    </select>
                    <button type="button" id="inventoryPrevPage" class="btn-muted page-btn" disabled>‹</button>
                    <span id="inventoryPageIndicator">1</span>
                    <button type="button" id="inventoryNextPage" class="btn-muted page-btn" disabled>›</button>
                  </div>
                </div>
              </div>
            </div>
            <aside class="inventory-aside">
              <div class="panel inventory-quick-panel">
                <h3>Tổng quan nhanh</h3>
                <div id="inventoryQuickOverview"></div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <nav class="mobile-tab-bar" id="mobileTabBar" aria-label="Điều hướng chính">
        <button type="button" class="mobile-tab tab active" data-tab="overview">
          <span class="mobile-tab-icon" aria-hidden="true">📊</span>
          <span class="mobile-tab-label">Tổng quan</span>
        </button>
        <button type="button" class="mobile-tab tab" data-tab="orders">
          <span class="mobile-tab-icon" aria-hidden="true">🛒</span>
          <span class="mobile-tab-label">Đơn hàng</span>
        </button>
        <button type="button" class="mobile-tab tab" data-tab="inventory">
          <span class="mobile-tab-icon" aria-hidden="true">🏷️</span>
          <span class="mobile-tab-label">Tồn kho</span>
        </button>
        <button type="button" class="mobile-tab tab" data-tab="products">
          <span class="mobile-tab-icon" aria-hidden="true">📦</span>
          <span class="mobile-tab-label">Sản phẩm</span>
        </button>
        <button type="button" class="mobile-tab tab" data-tab="customers">
          <span class="mobile-tab-icon" aria-hidden="true">👥</span>
          <span class="mobile-tab-label">Khách</span>
        </button>
      </nav>
    </div>

    <div class="modal" id="editModal" aria-hidden="true">
      <div class="modal-card">
        <div class="modal-head">
          <h3 id="modalTitle">Chỉnh sửa</h3>
          <button type="button" class="icon-btn" id="modalClose">x</button>
        </div>
        <form id="modalForm" class="modal-form"></form>
      </div>
    </div>

    <div class="modal" id="batchHistoryModal" aria-hidden="true">
      <div class="modal-card modal-card-wide">
        <div class="modal-head">
          <h3 id="batchHistoryTitle">Lịch sử lô</h3>
          <button type="button" class="icon-btn" id="batchHistoryClose">x</button>
        </div>
        <div id="batchHistoryBody" class="batch-history-body"></div>
      </div>
    </div>

    <div class="modal" id="batchFormModal" aria-hidden="true">
      <div class="modal-card">
        <div class="modal-head">
          <h3 id="batchFormTitle">Lô hàng</h3>
          <button type="button" class="icon-btn" id="batchFormClose">x</button>
        </div>
        <form id="batchForm" class="modal-form"></form>
      </div>
    </div>

    <div class="modal" id="importModal" aria-hidden="true">
      <div class="modal-card import-modal-card">
        <div class="modal-head">
          <h3 id="importModalTitle">Nhập dữ liệu từ Excel</h3>
          <button type="button" class="icon-btn" id="importModalClose">x</button>
        </div>
        <p id="importModalDesc">Chọn file .xlsx hoặc .csv để đưa dữ liệu từ file hiện tại vào hệ thống.</p>
        <div class="import-row">
          <input type="file" id="importFile" accept=".xlsx,.xls,.csv" />
          <button type="button" id="importBtn">Import</button>
        </div>
        <div id="importModalExtraActions" class="import-extra-actions">
          <button type="button" id="downloadImportTemplateBtn" class="btn-muted">📥 Tải file mẫu Excel</button>
          <button type="button" id="seedBtn" class="secondary">Nạp dữ liệu mẫu</button>
          <button type="button" id="resetBtn" class="danger">Xóa toàn bộ dữ liệu</button>
        </div>
        <small id="importModalHint" class="import-modal-hint">
          Tên sheet gợi ý: <code>Products</code>, <code>Customers</code>, <code>Orders</code>.
        </small>
      </div>
    </div>
  </body>
</html>
