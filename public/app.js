const STORAGE_KEY = "guppy-ocean-store-v2";
const STORAGE_KEY_LEGACY = "guppy-ocean-store-v1";
const ACTIVE_TAB_KEY = "guppy-ocean-active-tab-v1";
const TOPBAR_TITLES = {
  overview: "Dashboard Quản lý đơn hàng",
  orders: "Đơn hàng",
  inventory: "Quản lý kho theo lô",
  products: "Sản phẩm",
  customers: "Khách hàng",
  settings: "Cài đặt",
};
const TOPBAR_SUBTITLES = {
  overview: "Tổng quan hoạt động kinh doanh hệ thống",
  orders: "Tạo đơn bán/nhập, phân bổ lô và tra cứu lịch sử",
  inventory: "Theo dõi tồn kho theo từng lô nhập hàng",
  products: "Danh mục sản phẩm, giá bán và tình trạng tồn kho",
  customers: "Khách hàng, nhà cung cấp và giá trị giao dịch",
  settings: "Tùy chỉnh giao diện và trải nghiệm",
};
const SIDEBAR_COLLAPSED_KEY = "guppy-sidebar-collapsed-v1";
const THEME_KEY = "guppy-theme-mode-v1";
const SIDEBAR_DRAWER_MQ = window.matchMedia("(max-width: 1024px)");

const state = { products: [], customers: [], orders: [], batches: [], promotions: [] };
const editState = { entity: "", id: "", orderCode: "" };
let promoEditId = null;
let _pendingProductImage = null;
const orderBuilder = {
  items: [],
  purchaseBatchMode: "new",
  existingBatchId: "",
  lotCode: "",
  receivedAt: "",
  saleAllocations: [],
  saleAllocQtyTouched: false,
  expiryDate: "",
  warehouse: "main",
};
const inventoryListState = {
  search: "",
  category: "",
  warehouse: "",
  status: "",
  onlyAvailable: false,
  nearExpiry: false,
  page: 1,
  pageSize: 10,
};
const productListState = {
  search: "",
  category: "",
  status: "",
  sort: "newest",
  page: 1,
  pageSize: 10,
  selectedIds: new Set(),
};
const LOW_STOCK_THRESHOLD = 5;
const OVERVIEW_LOW_STOCK_DISPLAY_MAX = 15;
const OVERVIEW_WIDGET_ROWS = 3;
const OVERVIEW_RECENT_ROWS = 5;
const NEAR_EXPIRY_DAYS = 30;
const BATCH_LOW_STOCK_RATIO = 0.2;
const STOCK_ALLOC_POLICY_KEY = "guppy-stock-alloc-policy";
const WAREHOUSE_LABELS = { main: "Kho chính", secondary: "Kho phụ" };
let importModalMode = "all";
const customerListState = {
  activeType: "customer",
  search: "",
  source: "",
  sort: "newest",
  page: 1,
  pageSize: 10,
  selectedIds: new Set(),
};
const orderListState = {
  search: "",
  status: "",
  type: "",
  page: 1,
  pageSize: 10,
  selectedIds: new Set(),
};
const overviewListState = {
  search: "",
  globalSearch: "",
  page: 1,
  pageSize: 10,
};
const overviewChartState = {
  granularity: "day",
  yearFrom: new Date().getFullYear() - 4,
  yearTo: new Date().getFullYear(),
};

const SHIPPING_CARRIERS = [
  { value: "", label: "Chọn đơn vị" },
  { value: "ghn", label: "GHN" },
  { value: "viettel_post", label: "Viettel Post" },
  { value: "ghtk", label: "GHTK" },
  { value: "vnpost", label: "VNPost" },
  { value: "jtexpress", label: "J&T Express" },
  { value: "ninjavan", label: "Ninja Van" },
  { value: "grab", label: "Grab" },
  { value: "ahamove", label: "AhaMove" },
  { value: "shopee_express", label: "Shopee Express" },
  { value: "lazada_express", label: "Lazada Express" },
  { value: "tu_giao", label: "Tự giao / Khách đến lấy" },
  { value: "khac", label: "Khác" },
];

const el = {
  dashboardKpiGrid: document.getElementById("dashboardKpiGrid"),
  monthFilter: document.getElementById("monthFilter"),
  monthScope: document.getElementById("monthScope"),
  topbarTitle: document.getElementById("topbarTitle"),
  topbarSubtitle: document.getElementById("topbarSubtitle"),
  overviewRevenueChart: document.getElementById("overviewRevenueChart"),
  overviewRevenueGranularity: document.getElementById("overviewRevenueGranularity"),
  overviewRevenueMonthFilter: document.getElementById("overviewRevenueMonthFilter"),
  overviewRevenueYearFilter: document.getElementById("overviewRevenueYearFilter"),
  overviewRevenueYearFrom: document.getElementById("overviewRevenueYearFrom"),
  overviewRevenueYearTo: document.getElementById("overviewRevenueYearTo"),
  overviewRevenueYearRangeWrap: document.getElementById("overviewRevenueYearRangeWrap"),
  overviewRevenuePeriodLabel: document.getElementById("overviewRevenuePeriodLabel"),
  overviewCategoryChart: document.getElementById("overviewCategoryChart"),
  overviewCategoryLegend: document.getElementById("overviewCategoryLegend"),
  overviewCategoryGranularity: document.getElementById("overviewCategoryGranularity"),
  overviewCategoryMonthFilter: document.getElementById("overviewCategoryMonthFilter"),
  overviewCategoryYearFilter: document.getElementById("overviewCategoryYearFilter"),
  overviewCategoryYearFrom: document.getElementById("overviewCategoryYearFrom"),
  overviewCategoryYearTo: document.getElementById("overviewCategoryYearTo"),
  overviewCategoryYearRangeWrap: document.getElementById("overviewCategoryYearRangeWrap"),
  overviewCategoryPeriodLabel: document.getElementById("overviewCategoryPeriodLabel"),
  overviewRecentOrders: document.getElementById("overviewRecentOrders"),
  overviewBestProducts: document.getElementById("overviewBestProducts"),
  overviewGlobalSearch: document.getElementById("overviewGlobalSearch"),
  overviewReportBtn: document.getElementById("overviewReportBtn"),
  overviewViewAllOrders: document.getElementById("overviewViewAllOrders"),
  overviewBestExportBtn: document.getElementById("overviewBestExportBtn"),
  overviewBestPageSize: document.getElementById("overviewBestPageSize"),
  overviewBestPaginationInfo: document.getElementById("overviewBestPaginationInfo"),
  overviewBestPageIndicator: document.getElementById("overviewBestPageIndicator"),
  overviewBestPrevPage: document.getElementById("overviewBestPrevPage"),
  overviewBestNextPage: document.getElementById("overviewBestNextPage"),
  productForm: document.getElementById("productForm"),
  customerForm: document.getElementById("customerForm"),
  orderForm: document.getElementById("orderForm"),
  orderItemForm: document.getElementById("orderItemForm"),
  orderItemsTable: document.getElementById("orderItemsTable"),
  orderSummaryCards: document.getElementById("orderSummaryCards"),
  orderDate: document.getElementById("orderDate"),
  orderNote: document.getElementById("orderNote"),
  orderShippingFee: document.getElementById("orderShippingFee"),
  orderShippingCarrier: document.getElementById("orderShippingCarrier"),
  orderCreatedBy: document.getElementById("orderCreatedBy"),
  orderDashboard: document.getElementById("orderDashboard"),
  orderItemsTableFoot: document.getElementById("orderItemsTableFoot"),
  saveOrderBtn: document.getElementById("saveOrderBtn"),
  saveOrderDraftBtn: document.getElementById("saveOrderDraftBtn"),
  resetOrderBuilderBtn: document.getElementById("resetOrderBuilderBtn"),
  orderHistorySearch: document.getElementById("orderHistorySearch"),
  orderHistoryScope: document.getElementById("orderHistoryScope"),
  orderHistoryDayFilter: document.getElementById("orderHistoryDayFilter"),
  orderHistoryWeekFilter: document.getElementById("orderHistoryWeekFilter"),
  orderHistoryMonthFilter: document.getElementById("orderHistoryMonthFilter"),
  orderHistoryYearFilter: document.getElementById("orderHistoryYearFilter"),
  orderHistoryQuarterFilter: document.getElementById("orderHistoryQuarterFilter"),
  orderHistoryStatusFilter: document.getElementById("orderHistoryStatusFilter"),
  orderHistoryTypeFilter: document.getElementById("orderHistoryTypeFilter"),
  exportOrdersBtn: document.getElementById("exportOrdersBtn"),
  orderSelectAll: document.getElementById("orderSelectAll"),
  orderBulkMenuBtn: document.getElementById("orderBulkMenuBtn"),
  orderBulkMenu: document.getElementById("orderBulkMenu"),
  orderPageSize: document.getElementById("orderPageSize"),
  orderPaginationInfo: document.getElementById("orderPaginationInfo"),
  orderPageIndicator: document.getElementById("orderPageIndicator"),
  orderPrevPage: document.getElementById("orderPrevPage"),
  orderNextPage: document.getElementById("orderNextPage"),
  productDashboard: document.getElementById("productDashboard"),
  productTable: document.getElementById("productTable"),
  productSearch: document.getElementById("productSearch"),
  productCategoryFilter: document.getElementById("productCategoryFilter"),
  productStatusFilter: document.getElementById("productStatusFilter"),
  productSort: document.getElementById("productSort"),
  productPageSize: document.getElementById("productPageSize"),
  productPaginationInfo: document.getElementById("productPaginationInfo"),
  productPageIndicator: document.getElementById("productPageIndicator"),
  productPrevPage: document.getElementById("productPrevPage"),
  productNextPage: document.getElementById("productNextPage"),
  productSelectAll: document.getElementById("productSelectAll"),
  productBulkMenuBtn: document.getElementById("productBulkMenuBtn"),
  productBulkMenu: document.getElementById("productBulkMenu"),
  exportProductsBtn: document.getElementById("exportProductsBtn"),
  importProductsBtn: document.getElementById("importProductsBtn"),
  customerDashboard: document.getElementById("customerDashboard"),
  customerTable: document.getElementById("customerTable"),
  customerListTitle: document.getElementById("customerListTitle"),
  customerSearch: document.getElementById("customerSearch"),
  customerSourceFilter: document.getElementById("customerSourceFilter"),
  customerSort: document.getElementById("customerSort"),
  customerPageSize: document.getElementById("customerPageSize"),
  customerPaginationInfo: document.getElementById("customerPaginationInfo"),
  customerPageIndicator: document.getElementById("customerPageIndicator"),
  customerPrevPage: document.getElementById("customerPrevPage"),
  customerNextPage: document.getElementById("customerNextPage"),
  customerSelectAll: document.getElementById("customerSelectAll"),
  customerBulkMenuBtn: document.getElementById("customerBulkMenuBtn"),
  customerBulkMenu: document.getElementById("customerBulkMenu"),
  exportCustomersBtn: document.getElementById("exportCustomersBtn"),
  importCustomersBtn: document.getElementById("importCustomersBtn"),
  orderTable: document.getElementById("orderTable"),
  orderProductSearch: document.getElementById("orderProductSearch"),
  orderProductId: document.getElementById("orderProductId"),
  orderProductList: document.getElementById("orderProductList"),
  orderProductClear: document.getElementById("orderProductClear"),
  orderCustomerSearch: document.getElementById("orderCustomerSearch"),
  orderCustomerId: document.getElementById("orderCustomerId"),
  orderCustomerList: document.getElementById("orderCustomerList"),
  orderCustomerClear: document.getElementById("orderCustomerClear"),
  orderBatchPanel: document.getElementById("orderBatchPanel"),
  orderTypeSelect: document.querySelector('#orderForm [name="type"]'),
  inventoryDashboard: document.getElementById("inventoryDashboard"),
  inventoryTable: document.getElementById("inventoryTable"),
  inventoryPeriodScope: document.getElementById("inventoryPeriodScope"),
  inventoryPeriodDayFilter: document.getElementById("inventoryPeriodDayFilter"),
  inventoryPeriodWeekFilter: document.getElementById("inventoryPeriodWeekFilter"),
  inventoryPeriodMonthFilter: document.getElementById("inventoryPeriodMonthFilter"),
  inventoryPeriodYearFilter: document.getElementById("inventoryPeriodYearFilter"),
  inventoryPeriodQuarterFilter: document.getElementById("inventoryPeriodQuarterFilter"),
  inventorySearch: document.getElementById("inventorySearch"),
  inventoryCategoryFilter: document.getElementById("inventoryCategoryFilter"),
  inventoryWarehouseFilter: document.getElementById("inventoryWarehouseFilter"),
  inventoryStatusFilter: document.getElementById("inventoryStatusFilter"),
  inventoryOnlyAvailable: document.getElementById("inventoryOnlyAvailable"),
  inventoryNearExpiry: document.getElementById("inventoryNearExpiry"),
  inventoryPageSize: document.getElementById("inventoryPageSize"),
  inventoryPaginationInfo: document.getElementById("inventoryPaginationInfo"),
  inventoryPageIndicator: document.getElementById("inventoryPageIndicator"),
  inventoryPrevPage: document.getElementById("inventoryPrevPage"),
  inventoryNextPage: document.getElementById("inventoryNextPage"),
  inventoryCreateBatchForm: document.getElementById("inventoryCreateBatchForm"),
  inventoryBatchFormPanel: document.getElementById("inventoryBatchFormPanel"),
  inventoryExportBtn: document.getElementById("inventoryExportBtn"),
  inventoryImportBtn: document.getElementById("inventoryImportBtn"),
  inventoryPrintBtn: document.getElementById("inventoryPrintBtn"),
  inventoryQuickOverview: document.getElementById("inventoryQuickOverview"),
  batchHistoryModal: document.getElementById("batchHistoryModal"),
  batchHistoryTitle: document.getElementById("batchHistoryTitle"),
  batchHistoryBody: document.getElementById("batchHistoryBody"),
  batchHistoryClose: document.getElementById("batchHistoryClose"),
  batchFormModal: document.getElementById("batchFormModal"),
  batchFormTitle: document.getElementById("batchFormTitle"),
  batchForm: document.getElementById("batchForm"),
  batchFormClose: document.getElementById("batchFormClose"),
  importFile: document.getElementById("importFile"),
  importBtn: document.getElementById("importBtn"),
  seedBtn: document.getElementById("seedBtn"),
  resetBtn: document.getElementById("resetBtn"),
  downloadImportTemplateBtn: document.getElementById("downloadImportTemplateBtn"),
  importModal: document.getElementById("importModal"),
  importModalClose: document.getElementById("importModalClose"),
  importModalTitle: document.getElementById("importModalTitle"),
  importModalDesc: document.getElementById("importModalDesc"),
  importModalHint: document.getElementById("importModalHint"),
  importModalExtraActions: document.getElementById("importModalExtraActions"),
  editModal: document.getElementById("editModal"),
  modalForm: document.getElementById("modalForm"),
  modalTitle: document.getElementById("modalTitle"),
  modalClose: document.getElementById("modalClose"),
  promoForm: document.getElementById("promoForm"),
  promoSubmitBtn: document.getElementById("promoSubmitBtn"),
  promoCancelBtn: document.getElementById("promoCancelBtn"),
  promoTypeSelect: document.getElementById("promoTypeSelect"),
  promoValueGroup: document.getElementById("promoValueGroup"),
  promoValueLabelText: document.getElementById("promoValueLabelText"),
  promoValueInput: document.getElementById("promoValueInput"),
  promoBuyQtyGroup: document.getElementById("promoBuyQtyGroup"),
  promoGetQtyGroup: document.getElementById("promoGetQtyGroup"),
  promoList: document.getElementById("promoList"),
  orderPromoSelect: document.getElementById("orderPromoSelect"),
};

init();

function getCurrentMonthString() {
  return new Date().toISOString().slice(0, 7);
}

function getHeaderSelectedMonth() {
  if (el.monthScope?.value === "all") return "";
  return el.monthFilter?.value || getCurrentMonthString();
}

function getOrderYearBounds() {
  let minYear = Number.POSITIVE_INFINITY;
  let maxYear = Number.NEGATIVE_INFINITY;
  state.orders.forEach((o) => {
    const d = new Date(o.date);
    if (Number.isNaN(d.getTime())) return;
    const year = d.getFullYear();
    if (year < minYear) minYear = year;
    if (year > maxYear) maxYear = year;
  });
  if (!Number.isFinite(minYear) || !Number.isFinite(maxYear)) {
    const currentYear = new Date().getFullYear();
    return { from: currentYear, to: currentYear };
  }
  return { from: minYear, to: maxYear };
}

function syncOverviewChartStateWithHeaderPeriod() {
  const selectedMonth = getHeaderSelectedMonth();
  if (selectedMonth) {
    overviewChartState.granularity = "day";
    const selectedYear = Number(selectedMonth.split("-")[0]);
    if (selectedYear) {
      overviewChartState.yearFrom = selectedYear;
      overviewChartState.yearTo = selectedYear;
    }
    return;
  }
  const years = getOrderYearBounds();
  overviewChartState.granularity = "year";
  overviewChartState.yearFrom = years.from;
  overviewChartState.yearTo = years.to;
}

function init() {
  initTheme();
  if (el.monthScope) el.monthScope.value = "all";
  if (el.monthFilter) el.monthFilter.value = "";
  syncOverviewChartStateWithHeaderPeriod();
  initInventoryPeriodFilters();
  resetInventoryCreateBatchFormDefaults();
  initRevenueChartFilters();
  resetAllPageFiltersToAll();
  el.orderDate.value = new Date().toISOString().slice(0, 10);
  ensureCustomerCodes();
  initSidebarToggle();
  bindEvents();
  onHeaderMonthScopeChange();
  document.querySelectorAll(".mobile-tab.tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  resetOrderBuilderBatchDraft();
  bindOrderBatchPanel();
  restoreActiveTab();
  const activeTab = document.querySelector(".tab-content.active")?.id || "overview";
  document.body.dataset.activeTab = activeTab;
  updateTopbarTitle(activeTab);
  renderAll();
  finishBoot();
}

function resetAllPageFiltersToAll() {
  // Overview
  overviewListState.globalSearch = "";
  if (el.overviewGlobalSearch) el.overviewGlobalSearch.value = "";

  // Products
  productListState.search = "";
  productListState.category = "";
  productListState.status = "";
  productListState.sort = "newest";
  productListState.page = 1;
  productListState.selectedIds.clear();
  if (el.productSearch) el.productSearch.value = "";
  if (el.productCategoryFilter) el.productCategoryFilter.value = "";
  if (el.productStatusFilter) el.productStatusFilter.value = "";
  if (el.productSort) el.productSort.value = "newest";

  // Customers
  customerListState.search = "";
  customerListState.source = "";
  customerListState.sort = "newest";
  customerListState.page = 1;
  customerListState.selectedIds.clear();
  if (el.customerSearch) el.customerSearch.value = "";
  if (el.customerSourceFilter) el.customerSourceFilter.value = "";
  if (el.customerSort) el.customerSort.value = "newest";

  // Orders
  orderListState.search = "";
  orderListState.status = "";
  orderListState.type = "";
  orderListState.page = 1;
  orderListState.selectedIds.clear();
  if (el.orderHistorySearch) el.orderHistorySearch.value = "";
  if (el.orderHistoryScope) el.orderHistoryScope.value = "all";
  resetOrderHistoryPeriodFilters();
  if (el.orderHistoryStatusFilter) el.orderHistoryStatusFilter.value = "";
  if (el.orderHistoryTypeFilter) el.orderHistoryTypeFilter.value = "";

  // Inventory list filters
  inventoryListState.search = "";
  inventoryListState.category = "";
  inventoryListState.warehouse = "";
  inventoryListState.status = "";
  inventoryListState.onlyAvailable = false;
  inventoryListState.nearExpiry = false;
  inventoryListState.page = 1;
  if (el.inventorySearch) el.inventorySearch.value = "";
  if (el.inventoryCategoryFilter) el.inventoryCategoryFilter.value = "";
  if (el.inventoryWarehouseFilter) el.inventoryWarehouseFilter.value = "";
  if (el.inventoryStatusFilter) el.inventoryStatusFilter.value = "";
  if (el.inventoryOnlyAvailable) el.inventoryOnlyAvailable.checked = false;
  if (el.inventoryNearExpiry) el.inventoryNearExpiry.checked = false;
  resetInventoryPeriodFilters();

  // Apply and render
  onProductListFilterChange();
  onCustomerListFilterChange();
  onOrderListFilterChange();
  onInventoryFilterChange();
}

function isSidebarDrawerMode() {
  return SIDEBAR_DRAWER_MQ.matches;
}

function initSidebarToggle() {
  const shell = document.querySelector(".app-shell");
  const collapseBtn = document.getElementById("sidebarCollapseBtn");
  const expandBtn = document.getElementById("sidebarExpandBtn");
  const backdrop = document.getElementById("sidebarBackdrop");
  if (!shell || !collapseBtn || !expandBtn) return;

  const applySidebarState = (collapsed) => {
    if (isSidebarDrawerMode()) {
      shell.classList.remove("sidebar-collapsed");
      shell.classList.toggle("sidebar-open", !collapsed);
      collapseBtn.hidden = collapsed;
      expandBtn.hidden = !collapsed;
      if (backdrop) {
        backdrop.classList.toggle("is-visible", !collapsed);
        backdrop.setAttribute("aria-hidden", collapsed ? "true" : "false");
      }
      document.body.classList.toggle("sidebar-scroll-lock", !collapsed);
    } else {
      shell.classList.remove("sidebar-open");
      shell.classList.toggle("sidebar-collapsed", collapsed);
      collapseBtn.hidden = collapsed;
      expandBtn.hidden = !collapsed;
      if (backdrop) {
        backdrop.classList.remove("is-visible");
        backdrop.setAttribute("aria-hidden", "true");
      }
      document.body.classList.remove("sidebar-scroll-lock");
    }
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? "1" : "0");
  };

  const readCollapsed = () => {
    const stored = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    if (stored !== null) return stored === "1";
    // Desktop: menu luôn mở mặc định; mobile: drawer đóng mặc định
    return isSidebarDrawerMode();
  };

  applySidebarState(readCollapsed());
  if (!isSidebarDrawerMode() && shell.classList.contains("sidebar-collapsed") && expandBtn) {
    expandBtn.hidden = false;
  }

  collapseBtn.addEventListener("click", () => applySidebarState(true));
  expandBtn.addEventListener("click", () => applySidebarState(false));
  backdrop?.addEventListener("click", () => applySidebarState(true));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && shell.classList.contains("sidebar-open")) applySidebarState(true);
  });

  SIDEBAR_DRAWER_MQ.addEventListener("change", () => applySidebarState(readCollapsed()));
}

function bindEvents() {
  document.querySelectorAll('input[name="themeMode"]').forEach((input) => {
    input.addEventListener("change", onThemeModeChange);
  });
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
  });
  el.monthScope?.addEventListener("change", onHeaderMonthScopeChange);
  el.monthFilter.addEventListener("change", onHeaderMonthFilterChange);
  el.overviewRevenueGranularity?.addEventListener("change", onRevenueChartGranularityChange);
  el.overviewRevenueMonthFilter?.addEventListener("change", onRevenueChartMonthChange);
  el.overviewRevenueYearFilter?.addEventListener("change", () => renderRevenueChart());
  el.overviewRevenueYearFrom?.addEventListener("change", onRevenueChartYearRangeChange);
  el.overviewRevenueYearTo?.addEventListener("change", onRevenueChartYearRangeChange);
  el.overviewCategoryGranularity?.addEventListener("change", onCategoryChartGranularityChange);
  el.overviewCategoryMonthFilter?.addEventListener("change", onCategoryChartMonthChange);
  el.overviewCategoryYearFilter?.addEventListener("change", onCategoryChartYearChange);
  el.overviewCategoryYearFrom?.addEventListener("change", onCategoryChartYearRangeChange);
  el.overviewCategoryYearTo?.addEventListener("change", onCategoryChartYearRangeChange);
  el.inventorySearch?.addEventListener("input", onInventoryFilterChange);
  el.inventoryCategoryFilter?.addEventListener("change", onInventoryFilterChange);
  el.inventoryWarehouseFilter?.addEventListener("change", onInventoryFilterChange);
  el.inventoryStatusFilter?.addEventListener("change", onInventoryFilterChange);
  el.inventoryPeriodScope?.addEventListener("change", onInventoryPeriodScopeChange);
  el.inventoryPeriodDayFilter?.addEventListener("change", onInventoryPeriodFilterChange);
  el.inventoryPeriodWeekFilter?.addEventListener("change", onInventoryPeriodFilterChange);
  el.inventoryPeriodMonthFilter?.addEventListener("change", onInventoryPeriodFilterChange);
  el.inventoryPeriodYearFilter?.addEventListener("change", onInventoryPeriodFilterChange);
  el.inventoryPeriodQuarterFilter?.addEventListener("change", onInventoryPeriodFilterChange);
  el.inventoryOnlyAvailable?.addEventListener("change", onInventoryFilterChange);
  el.inventoryNearExpiry?.addEventListener("change", onInventoryFilterChange);
  el.inventoryPageSize?.addEventListener("change", onInventoryPageSizeChange);
  el.inventoryPrevPage?.addEventListener("click", () => changeInventoryPage(-1));
  el.inventoryNextPage?.addEventListener("click", () => changeInventoryPage(1));
  el.inventoryCreateBatchForm?.addEventListener("submit", onSubmitInventoryCreateBatchForm);
  el.inventoryCreateBatchForm?.addEventListener("reset", resetInventoryCreateBatchFormDefaults);
  el.inventoryExportBtn?.addEventListener("click", () => exportBatchesToExcel(getInventoryRows()));
  el.inventoryImportBtn?.addEventListener("click", openBatchImportModal);
  el.inventoryPrintBtn?.addEventListener("click", () => printBatchLabels(getInventoryRows()));
  el.batchHistoryClose?.addEventListener("click", closeBatchHistoryModal);
  el.batchFormClose?.addEventListener("click", closeBatchFormModal);
  el.batchForm?.addEventListener("submit", onSubmitBatchForm);
  el.inventoryTable?.addEventListener("click", onInventoryTableClick);
  el.orderItemForm?.querySelector('[name="quantity"]')?.addEventListener("input", () => {
    orderBuilder.saleAllocQtyTouched = false;
    syncSaleAllocQtyFromProductForm(true);
    renderOrderBatchPanel();
  });
  el.overviewGlobalSearch?.addEventListener("input", onOverviewGlobalSearch);
  el.overviewReportBtn?.addEventListener("click", onOverviewReport);
  el.overviewViewAllOrders?.addEventListener("click", () => switchTab("orders"));
  el.overviewBestExportBtn?.addEventListener("click", exportOverviewBestProducts);
  el.overviewBestPageSize?.addEventListener("change", onOverviewBestPageSizeChange);
  el.overviewBestPrevPage?.addEventListener("click", () => changeOverviewBestPage(-1));
  el.overviewBestNextPage?.addEventListener("click", () => changeOverviewBestPage(1));

  el.productForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(el.productForm);
    const product = {
      id: uid(),
      code: generateProductCode(),
      name: form.get("name")?.toString().trim(),
      category: form.get("category")?.toString().trim(),
      unit: form.get("unit")?.toString().trim(),
      price: Number(form.get("price") || 0),
      openingStock: Number(form.get("openingStock") || 0),
      image: _pendingProductImage || form.get("image")?.toString() || "",
    };
    _pendingProductImage = null;
    const previewEl = document.getElementById("productImagePreview");
    if (previewEl) { previewEl.innerHTML = ""; previewEl.hidden = true; }
    const dataEl = document.getElementById("productImageData");
    if (dataEl) dataEl.value = "";
    state.products.push(product);
    ensureOpeningBatchForProduct(product, 0);
    saveAndRender(el.productForm);
  });

  document.getElementById("productImageFile")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await resizeImageFile(file);
    _pendingProductImage = dataUrl;
    const dataEl = document.getElementById("productImageData");
    if (dataEl) dataEl.value = dataUrl;
    const preview = document.getElementById("productImagePreview");
    if (preview) { preview.innerHTML = `<img src="${dataUrl}" alt="preview" />`; preview.hidden = false; }
  });

  document.getElementById("productImageUrl")?.addEventListener("blur", (e) => {
    const url = e.target.value.trim();
    if (!url) return;
    _pendingProductImage = url;
    const dataEl = document.getElementById("productImageData");
    if (dataEl) dataEl.value = url;
    const preview = document.getElementById("productImagePreview");
    if (preview) {
      preview.innerHTML = `<img src="${escapeHtml(url)}" alt="preview" onerror="this.style.opacity='0.3'" />`;
      preview.hidden = false;
    }
  });

  bindOrderProductCombobox();
  bindOrderCustomerCombobox();

  el.customerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(el.customerForm);
    state.customers.push({
      id: uid(),
      code: generateCustomerCode(),
      name: form.get("name")?.toString().trim(),
      recordType: customerListState.activeType,
      source: form.get("source")?.toString().trim() || "khac",
      phone: form.get("phone")?.toString().trim(),
      address: form.get("address")?.toString().trim() || "",
      email: form.get("email")?.toString().trim() || "",
      note: form.get("note")?.toString().trim() || "",
    });
    saveAndRender(el.customerForm);
  });

  el.orderItemForm.addEventListener("submit", onAddOrderItem);
  el.saveOrderBtn.addEventListener("click", () => onSaveOrder(false));
  el.saveOrderDraftBtn?.addEventListener("click", () => onSaveOrder(true));
  el.resetOrderBuilderBtn.addEventListener("click", resetOrderBuilder);
  el.orderItemsTable.addEventListener("click", onOrderItemAction);
  el.orderItemsTable.addEventListener("change", onOrderItemTableChange);
  el.orderForm.addEventListener("change", renderOrderBuilder);
  el.orderShippingFee?.addEventListener("input", renderOrderBuilder);
  el.orderHistorySearch?.addEventListener("input", onOrderListFilterChange);
  el.orderHistoryScope?.addEventListener("change", onOrderHistoryScopeChange);
  el.orderHistoryDayFilter?.addEventListener("change", onOrderListFilterChange);
  el.orderHistoryWeekFilter?.addEventListener("change", onOrderListFilterChange);
  el.orderHistoryMonthFilter?.addEventListener("change", onOrderListFilterChange);
  el.orderHistoryYearFilter?.addEventListener("change", onOrderListFilterChange);
  el.orderHistoryQuarterFilter?.addEventListener("change", onOrderListFilterChange);
  el.orderHistoryStatusFilter?.addEventListener("change", onOrderListFilterChange);
  el.orderHistoryTypeFilter?.addEventListener("change", onOrderListFilterChange);
  el.orderPageSize?.addEventListener("change", onOrderPageSizeChange);
  el.orderPrevPage?.addEventListener("click", () => changeOrderPage(-1));
  el.orderNextPage?.addEventListener("click", () => changeOrderPage(1));
  el.exportOrdersBtn?.addEventListener("click", () => exportOrdersToExcel(getFilteredGroupedOrders()));
  el.orderTable.addEventListener("change", onOrderTableChange);
  el.orderSelectAll?.addEventListener("change", onOrderSelectAllChange);
  el.orderBulkMenuBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleOrderBulkMenu();
  });
  el.orderBulkMenu?.addEventListener("click", onOrderBulkAction);
  document.addEventListener("click", onDocumentClickCloseOrderBulkMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOrderBulkMenu();
  });

  el.importBtn.addEventListener("click", importFromFile);
  el.downloadImportTemplateBtn?.addEventListener("click", downloadImportTemplate);
  el.seedBtn.addEventListener("click", () => {
    if (importModalMode === "products") seedSampleProducts();
    else if (importModalMode === "customers") seedSampleCustomers();
    else seedSampleData();
  });
  el.importProductsBtn?.addEventListener("click", () => openImportModal("products"));
  el.importCustomersBtn?.addEventListener("click", () => openImportModal("customers"));
  el.importModalClose.addEventListener("click", closeImportModal);
  el.importModal.addEventListener("click", (e) => {
    if (e.target === el.importModal) closeImportModal();
  });
  el.productTable.addEventListener("click", onProductAction);
  el.productTable.addEventListener("change", onProductTableChange);
  el.productSelectAll?.addEventListener("change", onProductSelectAllChange);
  el.exportProductsBtn?.addEventListener("click", () => exportProductsToExcel(getFilteredProducts()));
  el.productBulkMenuBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleProductBulkMenu();
  });
  el.productBulkMenu?.addEventListener("click", onProductBulkAction);
  document.addEventListener("click", onDocumentClickCloseBulkMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProductBulkMenu();
  });
  el.productSearch?.addEventListener("input", onProductListFilterChange);
  el.productCategoryFilter?.addEventListener("change", onProductListFilterChange);
  el.productStatusFilter?.addEventListener("change", onProductListFilterChange);
  el.productSort?.addEventListener("change", onProductListFilterChange);
  el.productPageSize?.addEventListener("change", onProductPageSizeChange);
  el.productPrevPage?.addEventListener("click", () => changeProductPage(-1));
  el.productNextPage?.addEventListener("click", () => changeProductPage(1));
  el.customerTable.addEventListener("click", onCustomerAction);
  el.customerTable.addEventListener("change", onCustomerTableChange);
  el.customerSelectAll?.addEventListener("change", onCustomerSelectAllChange);
  el.exportCustomersBtn?.addEventListener("click", () => exportCustomersToExcel(getFilteredCustomers()));
  el.customerBulkMenuBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCustomerBulkMenu();
  });
  el.customerBulkMenu?.addEventListener("click", onCustomerBulkAction);
  document.addEventListener("click", onDocumentClickCloseCustomerBulkMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCustomerBulkMenu();
  });
  el.customerSearch?.addEventListener("input", onCustomerListFilterChange);
  el.customerSourceFilter?.addEventListener("change", onCustomerListFilterChange);
  el.customerSort?.addEventListener("change", onCustomerListFilterChange);
  el.customerPageSize?.addEventListener("change", onCustomerPageSizeChange);
  el.customerPrevPage?.addEventListener("click", () => changeCustomerPage(-1));
  el.customerNextPage?.addEventListener("click", () => changeCustomerPage(1));
  document.querySelectorAll(".customer-type-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchCustomerTypeTab(tab.dataset.customerType));
  });
  el.orderTable.addEventListener("click", onOrderAction);
  el.modalClose.addEventListener("click", closeModal);
  el.editModal.addEventListener("click", (e) => {
    if (e.target === el.editModal) closeModal();
  });
  el.modalForm.addEventListener("submit", onSubmitModalForm);
  el.modalForm.addEventListener("click", (e) => {
    if (e.target.dataset.action === "close-modal") closeModal();
  });
  el.resetBtn.addEventListener("click", () => {
    if (!confirm("Bạn chắc chắn muốn xóa tất cả dữ liệu?")) return;
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  el.promoForm?.addEventListener("submit", onSubmitPromoForm);
  el.promoForm?.addEventListener("reset", () => setTimeout(cancelEditPromo, 0));
  el.promoCancelBtn?.addEventListener("click", cancelEditPromo);
  el.promoTypeSelect?.addEventListener("change", onPromoTypeChange);
  el.orderPromoSelect?.addEventListener("change", onOrderPromoChange);
}

function openImportModal(mode = "all") {
  importModalMode = mode;
  updateImportModalContent(mode);
  el.importFile.value = "";
  el.importModal.classList.add("open");
  el.importModal.setAttribute("aria-hidden", "false");
}

function closeImportModal() {
  el.importModal.classList.remove("open");
  el.importModal.setAttribute("aria-hidden", "true");
  importModalMode = "all";
}

function updateImportModalContent(mode) {
  if (mode === "products") {
    el.importModalTitle.textContent = "Nhập sản phẩm từ Excel";
    el.importModalDesc.textContent =
      "Chọn file .xlsx hoặc .csv để import danh sách sản phẩm vào hệ thống.";
    el.importModalHint.innerHTML =
      'Sheet gợi ý: <code>Products</code>. Cột: tên, mã sản phẩm, loại, đơn vị, giá bán, tồn kho. Giá vốn nhập tại tab Lô hàng.';
    el.importModalExtraActions.hidden = false;
    el.seedBtn.hidden = false;
    el.seedBtn.textContent = "Nạp dữ liệu mẫu sản phẩm";
    el.resetBtn.hidden = true;
    return;
  }

  if (mode === "customers") {
    el.importModalTitle.textContent = "Nhập khách hàng từ Excel";
    el.importModalDesc.textContent =
      "Chọn file .xlsx hoặc .csv để import danh sách khách hàng / nhà cung cấp.";
    el.importModalHint.innerHTML =
      'Sheet gợi ý: <code>Customers</code>. Cột: tên, mã KH, loại, nguồn, SĐT, địa chỉ, email, ghi chú.';
    el.importModalExtraActions.hidden = false;
    el.seedBtn.hidden = false;
    el.seedBtn.textContent = "Nạp dữ liệu mẫu khách hàng";
    el.resetBtn.hidden = true;
    return;
  }

  el.importModalTitle.textContent = "Nhập dữ liệu từ Excel";
  el.importModalDesc.textContent =
    "Chọn file .xlsx hoặc .csv để đưa dữ liệu từ file hiện tại vào hệ thống.";
  el.importModalHint.innerHTML =
    'Tên sheet gợi ý: <code>Products</code>, <code>Customers</code>, <code>Orders</code>.';
  el.importModalExtraActions.hidden = false;
  el.seedBtn.hidden = false;
  el.seedBtn.textContent = "Nạp dữ liệu mẫu";
  el.resetBtn.hidden = false;
}

function updateTopbarTitle(tabId) {
  const title = TOPBAR_TITLES[tabId];
  if (title && el.topbarTitle) el.topbarTitle.textContent = title;
  const subtitle = TOPBAR_SUBTITLES[tabId] || "";
  if (el.topbarSubtitle) {
    el.topbarSubtitle.textContent = subtitle;
    el.topbarSubtitle.hidden = !subtitle;
  }
}

function initTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  const fallback = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(stored || fallback);
}

function applyTheme(mode) {
  const theme = mode === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
  document.querySelectorAll('input[name="themeMode"]').forEach((input) => {
    input.checked = input.value === theme;
  });
}

function onThemeModeChange(e) {
  if (e.target.name !== "themeMode") return;
  applyTheme(e.target.value);
}

function updateMobileTabBar(tabId) {
  document.querySelectorAll(".mobile-tab.tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
}

function switchTab(id) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  document.querySelector(`.tab[data-tab="${id}"]`)?.classList.add("active");
  document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
  document.getElementById(id)?.classList.add("active");
  document.body.dataset.activeTab = id;
  updateTopbarTitle(id);
  updateMobileTabBar(id);
  localStorage.setItem(ACTIVE_TAB_KEY, id);
  if (isSidebarDrawerMode()) {
    const shell = document.querySelector(".app-shell");
    const expandBtn = document.getElementById("sidebarExpandBtn");
    const collapseBtn = document.getElementById("sidebarCollapseBtn");
    const backdrop = document.getElementById("sidebarBackdrop");
    if (shell) {
      shell.classList.remove("sidebar-open");
      if (expandBtn) expandBtn.hidden = false;
      if (collapseBtn) collapseBtn.hidden = true;
      backdrop?.classList.remove("is-visible");
      backdrop?.setAttribute("aria-hidden", "true");
      document.body.classList.remove("sidebar-scroll-lock");
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, "1");
    }
  }
}

function restoreActiveTab() {
  const saved = localStorage.getItem(ACTIVE_TAB_KEY);
  if (!saved) return;
  if (!document.getElementById(saved)) return;
  switchTab(saved);
}

function finishBoot() {
  requestAnimationFrame(() => {
    setTimeout(() => {
      document.body.classList.remove("app-booting");
      document.getElementById("bootLoader")?.setAttribute("aria-hidden", "true");
    }, 120);
  });
}

function renderAll() {
  renderDashboard();
  renderOverviewBlocks();
  renderProductDashboard();
  renderProductTable();
  renderCustomerDashboard();
  renderCustomerTable();
  renderInventoryPage();
  renderOrderDashboard();
  renderOrderTable();
  renderOrderShippingCarrierSelect();
  renderOrderBuilder();
  renderPromoList();
  updateOrderPromoSelect();
}

function renderDashboard() {
  const currentMonth = getHeaderSelectedMonth();
  const previousMonth = getPreviousMonth(currentMonth);
  const current = getMetricsForMonth(currentMonth);
  const previous = getMetricsForMonth(previousMonth);

  const primaryCards = [
    { label: "Số sản phẩm", value: state.products.length, icon: "📦", tone: "blue", delta: 0 },
    { label: "Số khách hàng", value: state.customers.length, icon: "👥", tone: "green", delta: 0 },
    { label: "Tổng tồn kho", value: current.totalStock.toLocaleString("vi-VN"), icon: "🧰", tone: "amber", delta: pct(current.totalStock, previous.totalStock) },
    { label: "Doanh thu bán", value: money(current.sales), icon: "📊", tone: "teal", delta: pct(current.sales, previous.sales) },
  ];
  const secondaryCards = [
    { label: "Chi phí nhập", value: money(current.purchases), icon: "🛒", tone: "orange", delta: pct(current.purchases, previous.purchases) },
    { label: "Lợi nhuận", value: money(current.net), icon: "📈", tone: "violet", delta: pct(current.net, previous.net) },
  ];

  if (el.dashboardKpiGrid) {
    el.dashboardKpiGrid.innerHTML =
      primaryCards.map((item) => overviewKpiCard(item)).join("") +
      secondaryCards.map((item) => overviewKpiCard(item)).join("") +
      buildOverviewLowStockWidgetHtml() +
      buildOverviewTopCustomersWidgetHtml();
  }
}

function getOverviewLowStockProducts() {
  return state.products
    .map((p) => ({ product: p, stock: getStock(p.id) }))
    .filter(({ stock }) => stock > 0 && stock <= OVERVIEW_LOW_STOCK_DISPLAY_MAX)
    .sort((a, b) => a.stock - b.stock);
}

function buildOverviewLowStockWidgetHtml() {
  const lowStock = getOverviewLowStockProducts();
  const display = lowStock.slice(0, OVERVIEW_WIDGET_ROWS);
  const badge = lowStock.length;

  return `<article class="card overview-widget overview-low-stock">
    <div class="overview-widget-head">
      <div class="overview-widget-title">
        <span class="overview-widget-icon warn" aria-hidden="true">⚠️</span>
        <h3>Cảnh báo tồn kho thấp</h3>
      </div>
      ${badge ? `<span class="overview-widget-badge">${badge}</span>` : ""}
    </div>
    <ul class="overview-widget-list">
      ${
        display.length
          ? display
              .map(
                ({ product, stock }) =>
                  `<li><span class="overview-widget-item-name">${escapeHtml(product.name)}</span><span class="overview-widget-item-meta">còn ${stock}</span></li>`
              )
              .join("")
          : `<li class="overview-widget-empty-item">Không có sản phẩm sắp hết hàng</li>`
      }
    </ul>
  </article>`;
}

function getTopCustomersForMonth(limit = 3) {
  const spendByCustomer = new Map();
  getOrdersGroupedForMonth()
    .filter((g) => g.type === "sale")
    .forEach((g) => {
      const key = g.customerName || "Khách lẻ/NCC";
      spendByCustomer.set(key, (spendByCustomer.get(key) || 0) + Number(g.totalRevenue || 0));
    });
  return [...spendByCustomer.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function buildOverviewTopCustomersWidgetHtml() {
  const top = getTopCustomersForMonth(OVERVIEW_WIDGET_ROWS);
  const medals = ["🥇", "🥈", "🥉"];

  return `<article class="card overview-widget overview-top-customers">
    <div class="overview-widget-head">
      <div class="overview-widget-title">
        <span class="overview-widget-icon trophy" aria-hidden="true">🏆</span>
        <h3>Top khách hàng</h3>
      </div>
    </div>
    <ol class="overview-widget-list overview-top-customer-list">
      ${
        top.length
          ? top
              .map(
                ([name, amount], idx) =>
                  `<li>
            <span class="overview-top-rank">${medals[idx] || idx + 1}</span>
            <span class="overview-top-name">${escapeHtml(name)}</span>
            <strong class="overview-top-amount">${money(amount)}</strong>
          </li>`
              )
              .join("")
          : `<li class="overview-top-customer-empty">
            <span class="overview-top-rank">🥇</span>
            <span class="overview-top-name">Chưa có dữ liệu khách trong tháng</span>
            <strong class="overview-top-amount">—</strong>
          </li>`
      }
    </ol>
  </article>`;
}

function renderOverviewBlocks() {
  const filteredOrders = getFilteredOrdersByMonth();
  renderRevenueChart();
  renderOverviewRecentOrders();
  renderCategoryDonut(getCategoryStockEntries());
  renderOverviewBestProducts(filteredOrders);
}

function getOrdersGroupedForMonth() {
  const month = getHeaderSelectedMonth();
  return getGroupedOrders()
    .filter((g) => {
      const d = new Date(g.date);
      if (Number.isNaN(d.getTime())) return false;
      if (!month) return true;
      return d.toISOString().slice(0, 7) === month;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function renderOverviewRecentOrders() {
  if (!el.overviewRecentOrders) return;
  const q = overviewListState.globalSearch.trim().toLowerCase();
  let recent = getOrdersGroupedForMonth().slice(0, 8);
  if (q) {
    recent = recent.filter(
      (g) =>
        g.orderCode.toLowerCase().includes(q) ||
        g.customerName.toLowerCase().includes(q) ||
        g.items.some((item) => item.productName.toLowerCase().includes(q))
    );
  }
  recent = recent.slice(0, OVERVIEW_RECENT_ROWS);

  el.overviewRecentOrders.innerHTML = recent.length
    ? recent
        .map((g) => {
          const amount = g.type === "sale" ? g.totalRevenue : g.totalCost;
          return `<div class="overview-recent-row">
            <div class="overview-recent-main">
              <span class="overview-recent-code">#${escapeHtml(g.orderCode)}</span>
              <span class="overview-recent-customer">${escapeHtml(g.customerName)}</span>
            </div>
            <div class="overview-recent-side">
              <strong>${money(amount)}</strong>
              <div class="overview-recent-meta">
                ${statusChip(g.status)}
                <small>${formatDate(g.date)}</small>
              </div>
            </div>
          </div>`;
        })
        .join("")
    : `<div class="overview-recent-row overview-recent-row--empty">
            <div class="overview-recent-main">
              <span class="overview-recent-code">—</span>
              <span class="overview-recent-customer">Chưa có đơn trong tháng</span>
            </div>
            <div class="overview-recent-side">
              <strong>—</strong>
              <div class="overview-recent-meta"><small>—</small></div>
            </div>
          </div>`;
}

function syncCategoryChartFiltersFromRevenue() {
  if (el.overviewCategoryGranularity && el.overviewRevenueGranularity) {
    el.overviewCategoryGranularity.value = el.overviewRevenueGranularity.value;
  }
  if (el.overviewCategoryMonthFilter && el.overviewRevenueMonthFilter) {
    el.overviewCategoryMonthFilter.value = el.overviewRevenueMonthFilter.value;
  }
  if (el.overviewCategoryYearFilter && el.overviewRevenueYearFilter) {
    el.overviewCategoryYearFilter.value = el.overviewRevenueYearFilter.value;
  }
  if (el.overviewCategoryYearFrom && el.overviewRevenueYearFrom) {
    el.overviewCategoryYearFrom.value = el.overviewRevenueYearFrom.value;
  }
  if (el.overviewCategoryYearTo && el.overviewRevenueYearTo) {
    el.overviewCategoryYearTo.value = el.overviewRevenueYearTo.value;
  }
}

function syncRevenueChartFiltersFromCategory() {
  if (el.overviewCategoryGranularity) {
    overviewChartState.granularity = el.overviewCategoryGranularity.value || "day";
    if (el.overviewRevenueGranularity) el.overviewRevenueGranularity.value = overviewChartState.granularity;
  }
  if (el.overviewCategoryMonthFilter && el.overviewRevenueMonthFilter) {
    el.overviewRevenueMonthFilter.value = el.overviewCategoryMonthFilter.value;
  }
  if (el.overviewCategoryYearFilter && el.overviewRevenueYearFilter) {
    el.overviewRevenueYearFilter.value = el.overviewCategoryYearFilter.value;
  }
  if (el.overviewCategoryYearFrom && el.overviewRevenueYearFrom) {
    el.overviewRevenueYearFrom.value = el.overviewCategoryYearFrom.value;
    overviewChartState.yearFrom = Number(el.overviewCategoryYearFrom.value) || overviewChartState.yearFrom;
  }
  if (el.overviewCategoryYearTo && el.overviewRevenueYearTo) {
    el.overviewRevenueYearTo.value = el.overviewCategoryYearTo.value;
    overviewChartState.yearTo = Number(el.overviewCategoryYearTo.value) || overviewChartState.yearTo;
  }
}

function onCategoryChartGranularityChange() {
  syncRevenueChartFiltersFromCategory();
  if (overviewChartState.granularity === "month") {
    const year = getChartYearValue();
    const yearStr = String(year);
    if (el.overviewRevenueYearFilter) el.overviewRevenueYearFilter.value = yearStr;
    if (el.overviewCategoryYearFilter) el.overviewCategoryYearFilter.value = yearStr;
  }
  updateOverviewChartFilterUI();
  renderRevenueChart();
  renderCategoryDonut(getCategoryStockEntries());
}

function onCategoryChartMonthChange() {
  syncRevenueChartFiltersFromCategory();
  if (el.monthFilter && el.overviewCategoryMonthFilter) {
    el.monthFilter.value = el.overviewCategoryMonthFilter.value;
  }
  const year = Number((el.overviewCategoryMonthFilter?.value || "").split("-")[0]);
  const yearStr = year ? String(year) : "";
  if (yearStr && el.overviewRevenueYearFilter) el.overviewRevenueYearFilter.value = yearStr;
  if (yearStr && el.overviewCategoryYearFilter) el.overviewCategoryYearFilter.value = yearStr;
  renderAll();
}

function onCategoryChartYearChange() {
  syncRevenueChartFiltersFromCategory();
  renderRevenueChart();
  renderCategoryDonut(getCategoryStockEntries());
}

function onCategoryChartYearRangeChange() {
  const from = Number(el.overviewCategoryYearFrom?.value);
  const to = Number(el.overviewCategoryYearTo?.value);
  if (!from || !to) return;
  overviewChartState.yearFrom = Math.min(from, to);
  overviewChartState.yearTo = Math.max(from, to);
  if (el.overviewRevenueYearFrom) el.overviewRevenueYearFrom.value = String(overviewChartState.yearFrom);
  if (el.overviewRevenueYearTo) el.overviewRevenueYearTo.value = String(overviewChartState.yearTo);
  if (el.overviewCategoryYearFrom) el.overviewCategoryYearFrom.value = String(overviewChartState.yearFrom);
  if (el.overviewCategoryYearTo) el.overviewCategoryYearTo.value = String(overviewChartState.yearTo);
  renderRevenueChart();
  renderCategoryDonut(getCategoryStockEntries());
}

function getProductIdsInChartPeriod() {
  const granularity = overviewChartState.granularity || "day";
  const ids = new Set();
  state.orders.forEach((o) => {
    const d = new Date(o.date);
    if (Number.isNaN(d.getTime())) return;
    if (granularity === "day" || granularity === "week") {
      if (d.toISOString().slice(0, 7) !== getChartMonthValue()) return;
    } else if (granularity === "month") {
      if (d.getFullYear() !== getChartYearValue()) return;
    } else {
      const y = d.getFullYear();
      if (y < overviewChartState.yearFrom || y > overviewChartState.yearTo) return;
    }
    ids.add(o.productId);
  });
  return ids;
}

function getCategoryStockEmptyMessage() {
  const g = overviewChartState.granularity || "day";
  if (g === "year") {
    return `Không có SP phát sinh đơn (${overviewChartState.yearFrom}–${overviewChartState.yearTo})`;
  }
  if (g === "month") {
    return `Không có SP phát sinh đơn trong năm ${getChartYearValue()}`;
  }
  const month = getChartMonthValue();
  const [y, m] = month.split("-").map(Number);
  const label = new Date(y, m - 1, 1).toLocaleDateString("vi-VN", { month: "long", year: "numeric" });
  return `Không có SP phát sinh đơn trong ${label}`;
}

function getCategoryStockEntries() {
  const productIdsInPeriod = getProductIdsInChartPeriod();
  const categoryMap = new Map();

  state.products.forEach((p) => {
    if (!productIdsInPeriod.has(p.id)) return;
    const stock = Math.max(0, getStock(p.id));
    const cat = p.category || "khác";
    categoryMap.set(cat, (categoryMap.get(cat) || 0) + stock);
  });

  return [...categoryMap.entries()].sort((a, b) => b[1] - a[1]);
}

function getOverviewBestProductRows(filteredOrders) {
  const salesByProduct = new Map();
  filteredOrders
    .filter((o) => o.type === "sale")
    .forEach((o) => {
      const current = salesByProduct.get(o.productId) || { qty: 0, revenue: 0 };
      const lineAmount = Number(o.amount ?? o.quantity * Number(o.unitPrice || 0));
      salesByProduct.set(o.productId, {
        qty: current.qty + o.quantity,
        revenue: current.revenue + lineAmount,
      });
    });

  const q = (overviewListState.search || overviewListState.globalSearch).trim().toLowerCase();
  return [...salesByProduct.entries()]
    .map(([productId, data]) => {
      const product = state.products.find((p) => p.id === productId);
      return { productId, product, data };
    })
    .filter(({ product }) => {
      if (!q) return true;
      const name = (product?.name || "").toLowerCase();
      const category = (product?.category || "").toLowerCase();
      return name.includes(q) || category.includes(q);
    })
    .sort((a, b) => b.data.qty - a.data.qty);
}

function renderOverviewBestProducts(filteredOrders) {
  if (!el.overviewBestProducts) return;
  const allRows = getOverviewBestProductRows(filteredOrders);
  const total = allRows.length;
  const totalPages = Math.max(1, Math.ceil(total / overviewListState.pageSize));
  if (overviewListState.page > totalPages) overviewListState.page = totalPages;
  const start = (overviewListState.page - 1) * overviewListState.pageSize;
  const pageRows = allRows.slice(start, start + overviewListState.pageSize);

  el.overviewBestProducts.innerHTML = pageRows.length
    ? pageRows
        .map(({ product, data }, idx) => {
          const rank = start + idx + 1;
          const thumb = product?.category === "scrunchie" ? "🎀" : product?.category === "móc khóa" ? "🔑" : "📦";
          return `<tr>
        <td>${rank}</td>
        <td>
          <div class="overview-product-cell">
            <span class="overview-product-thumb" aria-hidden="true">${thumb}</span>
            <span>${escapeHtml(product?.name || "N/A")}</span>
          </div>
        </td>
        <td>${escapeHtml(product?.category || "-")}</td>
        <td>${data.qty}</td>
        <td>${money(data.revenue)}</td>
        <td>${product ? getStock(product.id) : 0}</td>
      </tr>`;
        })
        .join("")
    : `<tr><td colspan="6">Chưa có dữ liệu bán hàng trong tháng</td></tr>`;

  if (el.overviewBestPaginationInfo) {
    const end = total ? Math.min(start + pageRows.length, total) : 0;
    el.overviewBestPaginationInfo.textContent = total
      ? `Hiển thị ${start + 1} đến ${end} của ${total} sản phẩm`
      : "Hiển thị 0 đến 0 của 0 sản phẩm";
  }
  if (el.overviewBestPageIndicator) {
    el.overviewBestPageIndicator.textContent = `${overviewListState.page} / ${totalPages}`;
  }
  if (el.overviewBestPrevPage) el.overviewBestPrevPage.disabled = overviewListState.page <= 1;
  if (el.overviewBestNextPage) el.overviewBestNextPage.disabled = overviewListState.page >= totalPages;
}

function onOverviewGlobalSearch() {
  overviewListState.globalSearch = el.overviewGlobalSearch?.value.trim() || "";
  overviewListState.page = 1;
  renderOverviewBlocks();
}

function onOverviewBestPageSizeChange() {
  overviewListState.pageSize = Number(el.overviewBestPageSize?.value || 10);
  overviewListState.page = 1;
  renderOverviewBestProducts(getFilteredOrdersByMonth());
}

function changeOverviewBestPage(delta) {
  overviewListState.page += delta;
  renderOverviewBestProducts(getFilteredOrdersByMonth());
}

function onOverviewReport() {
  const month = getHeaderSelectedMonth();
  const orders = getOrdersGroupedForMonth();
  if (!orders.length) {
    alert("Không có đơn hàng trong phạm vi đã chọn để xuất báo cáo.");
    return;
  }
  exportOrdersToExcel(orders, month ? `bao-cao-thang-${month}` : "bao-cao-all-time");
}

function exportOverviewBestProducts() {
  const rows = getOverviewBestProductRows(getFilteredOrdersByMonth());
  if (!rows.length) {
    alert("Không có dữ liệu sản phẩm bán chạy để xuất.");
    return;
  }
  if (typeof XLSX === "undefined") {
    alert("Thư viện Excel chưa tải xong. Vui lòng thử lại sau vài giây.");
    return;
  }
  const sheetRows = rows.map(({ product, data }, idx) => ({
    "#": idx + 1,
    "Sản phẩm": product?.name || "N/A",
    Loại: product?.category || "-",
    "Đã bán": data.qty,
    "Doanh thu": data.revenue,
    "Tồn kho": product ? getStock(product.id) : 0,
  }));
  const sheet = XLSX.utils.json_to_sheet(sheetRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Best sellers");
  const month = getHeaderSelectedMonth();
  XLSX.writeFile(workbook, `san-pham-ban-chay-${month || "all-time"}.xlsx`);
}

function initRevenueChartFilters() {
  const month = getCurrentMonthString();
  const year = Number(month.split("-")[0]) || new Date().getFullYear();
  if (el.overviewRevenueMonthFilter) el.overviewRevenueMonthFilter.value = month;
  if (el.overviewRevenueYearFilter) el.overviewRevenueYearFilter.value = String(year);
  if (el.overviewRevenueYearFrom) el.overviewRevenueYearFrom.value = String(overviewChartState.yearFrom);
  if (el.overviewRevenueYearTo) el.overviewRevenueYearTo.value = String(overviewChartState.yearTo);
  if (el.overviewRevenueGranularity) el.overviewRevenueGranularity.value = overviewChartState.granularity;
  syncCategoryChartFiltersFromRevenue();
  updateOverviewChartFilterUI();
}

function onHeaderMonthScopeChange() {
  const isAllTime = el.monthScope?.value === "all";
  if (el.monthFilter) {
    el.monthFilter.hidden = isAllTime;
    if (isAllTime) {
      el.monthFilter.value = "";
    } else if (!el.monthFilter.value) {
      el.monthFilter.value = getCurrentMonthString();
    }
  }
  syncOverviewChartStateWithHeaderPeriod();
  onHeaderMonthFilterChange();
}

function onHeaderMonthFilterChange() {
  if (el.monthScope?.value === "all" && el.monthFilter) {
    el.monthFilter.value = "";
  }
  if (el.overviewRevenueMonthFilter) {
    el.overviewRevenueMonthFilter.value = el.monthFilter?.value || getCurrentMonthString();
  }
  if (el.overviewCategoryMonthFilter) {
    el.overviewCategoryMonthFilter.value = el.monthFilter?.value || getCurrentMonthString();
  }
  const year = Number((el.monthFilter?.value || "").split("-")[0]);
  const yearStr = year ? String(year) : "";
  if (yearStr && el.overviewRevenueYearFilter) el.overviewRevenueYearFilter.value = yearStr;
  if (yearStr && el.overviewCategoryYearFilter) el.overviewCategoryYearFilter.value = yearStr;
  syncOverviewChartStateWithHeaderPeriod();
  renderAll();
}

function onRevenueChartMonthChange() {
  if (el.monthFilter && el.overviewRevenueMonthFilter && el.monthScope?.value === "month") {
    el.monthFilter.value = el.overviewRevenueMonthFilter.value;
  }
  syncCategoryChartFiltersFromRevenue();
  const year = Number((el.overviewRevenueMonthFilter?.value || "").split("-")[0]);
  const yearStr = year ? String(year) : "";
  if (yearStr && el.overviewRevenueYearFilter) el.overviewRevenueYearFilter.value = yearStr;
  if (yearStr && el.overviewCategoryYearFilter) el.overviewCategoryYearFilter.value = yearStr;
  renderAll();
}

function onRevenueChartGranularityChange() {
  overviewChartState.granularity = el.overviewRevenueGranularity?.value || "day";
  if (overviewChartState.granularity === "month") {
    const year = getChartYearValue();
    const yearStr = String(year);
    if (el.overviewRevenueYearFilter) el.overviewRevenueYearFilter.value = yearStr;
    if (el.overviewCategoryYearFilter) el.overviewCategoryYearFilter.value = yearStr;
  }
  syncCategoryChartFiltersFromRevenue();
  updateOverviewChartFilterUI();
  renderRevenueChart();
  renderCategoryDonut(getCategoryStockEntries());
}

function onRevenueChartYearRangeChange() {
  const from = Number(el.overviewRevenueYearFrom?.value);
  const to = Number(el.overviewRevenueYearTo?.value);
  if (!from || !to) return;
  overviewChartState.yearFrom = Math.min(from, to);
  overviewChartState.yearTo = Math.max(from, to);
  if (el.overviewRevenueYearFrom) el.overviewRevenueYearFrom.value = String(overviewChartState.yearFrom);
  if (el.overviewRevenueYearTo) el.overviewRevenueYearTo.value = String(overviewChartState.yearTo);
  syncCategoryChartFiltersFromRevenue();
  renderRevenueChart();
  renderCategoryDonut(getCategoryStockEntries());
}

function updateOverviewChartFilterUI() {
  const g = overviewChartState.granularity;
  const showMonth = g === "day" || g === "week";
  const showYear = g === "month";
  const showRange = g === "year";
  const periodText = showMonth ? "Tháng" : showYear ? "Năm" : "Giai đoạn";
  const periodFor = showMonth
    ? "overviewRevenueMonthFilter"
    : showYear
      ? "overviewRevenueYearFilter"
      : "";
  const categoryPeriodFor = showMonth
    ? "overviewCategoryMonthFilter"
    : showYear
      ? "overviewCategoryYearFilter"
      : "";

  if (el.overviewRevenueMonthFilter) el.overviewRevenueMonthFilter.hidden = !showMonth;
  if (el.overviewCategoryMonthFilter) el.overviewCategoryMonthFilter.hidden = !showMonth;
  if (el.overviewRevenueYearFilter) el.overviewRevenueYearFilter.hidden = !showYear;
  if (el.overviewCategoryYearFilter) el.overviewCategoryYearFilter.hidden = !showYear;
  if (el.overviewRevenueYearRangeWrap) el.overviewRevenueYearRangeWrap.hidden = !showRange;
  if (el.overviewCategoryYearRangeWrap) el.overviewCategoryYearRangeWrap.hidden = !showRange;
  if (el.overviewRevenuePeriodLabel) {
    el.overviewRevenuePeriodLabel.setAttribute("for", periodFor);
    el.overviewRevenuePeriodLabel.textContent = periodText;
    el.overviewRevenuePeriodLabel.hidden = showRange;
  }
  if (el.overviewCategoryPeriodLabel) {
    el.overviewCategoryPeriodLabel.setAttribute("for", categoryPeriodFor);
    el.overviewCategoryPeriodLabel.textContent = periodText;
    el.overviewCategoryPeriodLabel.hidden = showRange;
  }
}

function getChartMonthValue() {
  return (
    el.overviewRevenueMonthFilter?.value ||
    el.overviewCategoryMonthFilter?.value ||
    getHeaderSelectedMonth() ||
    getCurrentMonthString()
  );
}

function getChartYearValue() {
  const y = Number(el.overviewRevenueYearFilter?.value || el.overviewCategoryYearFilter?.value);
  if (y) return y;
  const month = getChartMonthValue();
  return Number(month.split("-")[0]) || new Date().getFullYear();
}

function parseGroupedOrderDate(group) {
  const d = new Date(group.date);
  return Number.isNaN(d.getTime()) ? null : d;
}

function getSaleOrdersForRevenueChart() {
  const granularity = overviewChartState.granularity || "day";
  const sales = getGroupedOrders().filter((g) => g.type === "sale");

  if (granularity === "day" || granularity === "week") {
    const month = getChartMonthValue();
    return sales.filter((g) => {
      const d = parseGroupedOrderDate(g);
      return d && d.toISOString().slice(0, 7) === month;
    });
  }

  if (granularity === "month") {
    const year = getChartYearValue();
    return sales.filter((g) => {
      const d = parseGroupedOrderDate(g);
      return d && d.getFullYear() === year;
    });
  }

  const from = overviewChartState.yearFrom;
  const to = overviewChartState.yearTo;
  return sales.filter((g) => {
    const d = parseGroupedOrderDate(g);
    const y = d?.getFullYear();
    return d && y >= from && y <= to;
  });
}

function getRevenueProfitChartSeries() {
  const granularity = overviewChartState.granularity || "day";
  const orders = getSaleOrdersForRevenueChart();

  if (granularity === "day") {
    const month = getChartMonthValue();
    const [y, m] = month.split("-").map(Number);
    const bucketCount = new Date(y, m, 0).getDate();
    const sales = Array.from({ length: bucketCount }, () => 0);
    const profit = Array.from({ length: bucketCount }, () => 0);
    orders.forEach((g) => {
      const d = parseGroupedOrderDate(g);
      if (!d) return;
      const idx = d.getDate() - 1;
      if (idx < 0 || idx >= bucketCount) return;
      sales[idx] += Number(g.totalRevenue || 0);
      profit[idx] += Number(g.totalProfit || 0);
    });
    const labels = Array.from({ length: bucketCount }, (_, idx) => ({
      idx,
      label: String(idx + 1).padStart(2, "0"),
    }));
    return {
      sales,
      profit,
      bucketCount,
      labels,
      periodTitle: new Date(y, m - 1, 1).toLocaleDateString("vi-VN", { month: "long", year: "numeric" }),
      granularityLabel: "theo ngày",
    };
  }

  if (granularity === "week") {
    const month = getChartMonthValue();
    const [y, m] = month.split("-").map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const bucketCount = Math.ceil(daysInMonth / 7);
    const sales = Array.from({ length: bucketCount }, () => 0);
    const profit = Array.from({ length: bucketCount }, () => 0);
    orders.forEach((g) => {
      const d = parseGroupedOrderDate(g);
      if (!d) return;
      const wi = Math.floor((d.getDate() - 1) / 7);
      if (wi < 0 || wi >= bucketCount) return;
      sales[wi] += Number(g.totalRevenue || 0);
      profit[wi] += Number(g.totalProfit || 0);
    });
    const labels = Array.from({ length: bucketCount }, (_, idx) => {
      const startDay = idx * 7 + 1;
      const endDay = Math.min(daysInMonth, startDay + 6);
      return { idx, label: `T${idx + 1}`, title: `${startDay}–${endDay}/${m}` };
    });
    return {
      sales,
      profit,
      bucketCount,
      labels,
      periodTitle: new Date(y, m - 1, 1).toLocaleDateString("vi-VN", { month: "long", year: "numeric" }),
      granularityLabel: "theo tuần",
    };
  }

  if (granularity === "month") {
    const year = getChartYearValue();
    const bucketCount = 12;
    const sales = Array.from({ length: bucketCount }, () => 0);
    const profit = Array.from({ length: bucketCount }, () => 0);
    orders.forEach((g) => {
      const d = parseGroupedOrderDate(g);
      if (!d || d.getFullYear() !== year) return;
      const mi = d.getMonth();
      sales[mi] += Number(g.totalRevenue || 0);
      profit[mi] += Number(g.totalProfit || 0);
    });
    const labels = Array.from({ length: bucketCount }, (_, idx) => ({
      idx,
      label: new Date(year, idx, 1).toLocaleDateString("vi-VN", { month: "short" }),
    }));
    return {
      sales,
      profit,
      bucketCount,
      labels,
      periodTitle: `Năm ${year}`,
      granularityLabel: "theo tháng",
    };
  }

  const from = overviewChartState.yearFrom;
  const to = overviewChartState.yearTo;
  const years = [];
  for (let yr = from; yr <= to; yr += 1) years.push(yr);
  const bucketCount = Math.max(years.length, 1);
  const sales = Array.from({ length: bucketCount }, () => 0);
  const profit = Array.from({ length: bucketCount }, () => 0);
  const yearIndex = new Map(years.map((yr, idx) => [yr, idx]));
  orders.forEach((g) => {
    const d = parseGroupedOrderDate(g);
    if (!d) return;
    const idx = yearIndex.get(d.getFullYear());
    if (idx === undefined) return;
    sales[idx] += Number(g.totalRevenue || 0);
    profit[idx] += Number(g.totalProfit || 0);
  });
  const labels = years.map((yr, idx) => ({ idx, label: String(yr) }));
  return {
    sales,
    profit,
    bucketCount,
    labels,
    periodTitle: `${from} – ${to}`,
    granularityLabel: "theo năm",
  };
}

function buildEvenChartAxisTicks(labels, maxCount = 7) {
  if (!labels.length) return [];
  if (labels.length <= maxCount) return labels;
  const lastIdx = labels[labels.length - 1].idx;
  const ticks = [];
  for (let i = 0; i < maxCount; i += 1) {
    const idx = Math.round((i / (maxCount - 1)) * lastIdx);
    const label = labels[idx] || { idx, label: String(idx + 1) };
    if (!ticks.some((t) => t.idx === label.idx)) ticks.push(label);
  }
  return ticks;
}

function getChartXTickCount(bucketCount, granularity) {
  if (bucketCount <= 7) return bucketCount;
  if (granularity === "day") return 7;
  if (granularity === "week") return Math.min(bucketCount, 5);
  if (granularity === "month") return 6;
  return Math.min(bucketCount, 6);
}

function formatChartAxisMoney(value) {
  const v = Number(value) || 0;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace(".", ",")} tr`;
  if (v >= 1000) return `${Math.round(v / 1000)}k`;
  return String(Math.round(v));
}

function buildChartLinePoints(data, plotW, plotH, maxValue) {
  const max = Math.max(maxValue, 1);
  const step = plotW / Math.max(1, data.length - 1);
  return data.map((value, idx) => {
    const x = idx * step;
    const y = plotH - (Math.max(0, value) / max) * plotH;
    return { x, y, value, idx };
  });
}

function pathFromPoints(points) {
  return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");
}

function areaFromPoints(points, plotH) {
  if (!points.length) return "";
  const line = pathFromPoints(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x.toFixed(2)} ${plotH} L ${first.x.toFixed(2)} ${plotH} Z`;
}

function renderRevenueChart() {
  if (!el.overviewRevenueChart) return;
  updateOverviewChartFilterUI();
  const { sales, profit, bucketCount, labels, periodTitle, granularityLabel } = getRevenueProfitChartSeries();
  const maxVal = Math.max(...sales, ...profit, 1);
  const padL = 56;
  const padR = 10;
  const padT = 26;
  const padB = 30;
  const yLabelX = padL - 6;
  const plotW = 360;
  const plotH = 120;
  const vbW = padL + plotW + padR;
  const vbH = padT + plotH + padB;

  const salesPts = buildChartLinePoints(sales, plotW, plotH, maxVal);
  const profitPts = buildChartLinePoints(profit, plotW, plotH, maxVal);
  const offsetX = (x) => padL + x;
  const offsetY = (y) => padT + y;

  const tickCount = 4;
  const yTicks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const val = (maxVal / tickCount) * i;
    const y = padT + plotH - (val / maxVal) * plotH;
    return { val, y };
  });

  const gridLines = yTicks
    .map(
      ({ y }) =>
        `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + plotW}" y2="${y.toFixed(1)}" class="chart-grid-line" />`
    )
    .join("");

  const yLabels = yTicks
    .map(
      ({ val, y }) =>
        `<text x="${yLabelX}" y="${(y + 4).toFixed(1)}" class="chart-y-label" text-anchor="end">${formatChartAxisMoney(val)}</text>`
    )
    .join("");

  const granularity = overviewChartState.granularity || "day";
  const xTickCount = getChartXTickCount(bucketCount, granularity);
  const xLabelPoints = buildEvenChartAxisTicks(labels, xTickCount);
  const xTickX = (idx) => padL + (bucketCount <= 1 ? 0 : (idx / (bucketCount - 1)) * plotW);
  const xGridLines = xLabelPoints
    .map(
      ({ idx }) =>
        `<line x1="${xTickX(idx).toFixed(1)}" y1="${padT}" x2="${xTickX(idx).toFixed(1)}" y2="${padT + plotH}" class="chart-grid-line chart-grid-line-v" />`
    )
    .join("");
  const xLabels = xLabelPoints
    .map(({ idx, label }) => {
      const x = xTickX(idx);
      return `<text x="${x.toFixed(1)}" y="${vbH - 6}" class="chart-axis-label" text-anchor="middle">${escapeHtml(label)}</text>`;
    })
    .join("");

  const salesLine = pathFromPoints(salesPts.map((p) => ({ ...p, x: offsetX(p.x), y: offsetY(p.y) })));
  const profitLine = pathFromPoints(profitPts.map((p) => ({ ...p, x: offsetX(p.x), y: offsetY(p.y) })));
  const salesArea = areaFromPoints(
    salesPts.map((p) => ({ ...p, x: offsetX(p.x), y: offsetY(p.y) })),
    padT + plotH
  );
  const profitArea = areaFromPoints(
    profitPts.map((p) => ({ ...p, x: offsetX(p.x), y: offsetY(p.y) })),
    padT + plotH
  );

  const salesDots = salesPts
    .filter((p) => p.value > 0)
    .map(
      (p) =>
        `<circle cx="${offsetX(p.x).toFixed(2)}" cy="${offsetY(p.y).toFixed(2)}" r="4" class="chart-point-sales" />`
    )
    .join("");
  const profitDots = profitPts
    .filter((p) => p.value > 0)
    .map(
      (p) =>
        `<circle cx="${offsetX(p.x).toFixed(2)}" cy="${offsetY(p.y).toFixed(2)}" r="4" class="chart-point-profit" />`
    )
    .join("");

  const periodTotalSales = sales.reduce((s, v) => s + v, 0);
  const periodTotalProfit = profit.reduce((s, v) => s + v, 0);

  el.overviewRevenueChart.innerHTML = `
    <div class="revenue-chart-wrap">
      <div class="chart-summary-row">
        <span class="chart-period-badge">${escapeHtml(periodTitle)} · ${escapeHtml(granularityLabel)}</span>
        <span><i class="dot sales"></i>Doanh thu: <strong>${money(periodTotalSales)}</strong></span>
        <span><i class="dot profit"></i>Lợi nhuận: <strong>${money(periodTotalProfit)}</strong></span>
      </div>
      <svg viewBox="0 0 ${vbW} ${vbH}" class="revenue-line-chart" role="img" aria-label="Biểu đồ doanh thu lợi nhuận ${escapeHtml(granularityLabel)}">
        <text x="6" y="10" class="chart-y-unit" text-anchor="start">VNĐ</text>
        ${gridLines}
        ${xGridLines}
        ${yLabels}
        <path d="${salesArea}" class="chart-area-sales" />
        <path d="${profitArea}" class="chart-area-profit" />
        <path d="${salesLine}" class="line-sales" />
        <path d="${profitLine}" class="line-profit" />
        ${salesDots}
        ${profitDots}
        ${xLabels}
      </svg>
      <div class="chart-legend" aria-hidden="true">
        <span><i class="dot sales"></i>Doanh thu (VND)</span>
        <span><i class="dot profit"></i>Lợi nhuận (VND)</span>
      </div>
    </div>`;
}

function renderCategoryDonut(entries) {
  if (!el.overviewCategoryChart) return;
  const safe = entries.filter(([, value]) => value > 0);
  const total = safe.reduce((sum, [, value]) => sum + value, 0);
  if (!total) {
    const emptyMsg = getCategoryStockEmptyMessage();
    if (el.overviewCategoryLegend) {
      el.overviewCategoryLegend.classList.add("is-empty");
      el.overviewCategoryLegend.innerHTML = `<p class="category-legend-empty">${escapeHtml(emptyMsg)}</p>`;
    }
    el.overviewCategoryChart.innerHTML = `
    <div class="category-donut-visual">
      <div class="category-donut-ring category-donut-ring--empty">
        <div class="category-donut-hole">
          <small>Tổng tồn</small>
          <strong>0</strong>
          <span>đơn vị SP</span>
        </div>
      </div>
    </div>`;
    return;
  }

  const colors = [
    { fill: "#3b82f6", soft: "#dbeafe" },
    { fill: "#10b981", soft: "#d1fae5" },
    { fill: "#f59e0b", soft: "#fef3c7" },
    { fill: "#8b5cf6", soft: "#ede9fe" },
    { fill: "#ef4444", soft: "#fee2e2" },
  ];
  let acc = 0;
  const segments = safe
    .map(([, value], idx) => {
      const start = (acc / total) * 100;
      acc += value;
      const end = (acc / total) * 100;
      return `${colors[idx % colors.length].fill} ${start}% ${end}%`;
    })
    .join(", ");

  const legendHtml = safe
    .map(([name, value], idx) => {
      const pctVal = ((value / total) * 100).toFixed(1);
      const color = colors[idx % colors.length];
      return `<div class="category-legend-card" data-tone="${idx % 2 === 0 ? "blue" : "green"}">
        <div class="category-legend-head">
          <span class="category-swatch" style="background:${color.fill}"></span>
          <span class="category-legend-name">${escapeHtml(name)}</span>
          <strong class="category-legend-pct" style="color:${color.fill}">${pctVal}%</strong>
        </div>
        <div class="category-legend-bar"><span style="width:${pctVal}%;background:${color.fill}"></span></div>
        <small>${value.toLocaleString("vi-VN")} sản phẩm trong kho</small>
      </div>`;
    })
    .join("");

  if (el.overviewCategoryLegend) {
    el.overviewCategoryLegend.classList.remove("is-empty");
    el.overviewCategoryLegend.innerHTML = legendHtml;
  }

  el.overviewCategoryChart.innerHTML = `
    <div class="category-donut-visual">
      <div class="category-donut-ring" style="background: conic-gradient(${segments});">
        <div class="category-donut-hole">
          <small>Tổng tồn</small>
          <strong>${total.toLocaleString("vi-VN")}</strong>
          <span>đơn vị SP</span>
        </div>
      </div>
    </div>`;
}

function formatDate(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("vi-VN");
}


function isProductBulkMenuOpen() {
  return el.productBulkMenu?.classList.contains("is-open") ?? false;
}

function openProductBulkMenu() {
  el.productBulkMenu?.classList.add("is-open");
  el.productBulkMenuBtn?.setAttribute("aria-expanded", "true");
}

function closeProductBulkMenu() {
  el.productBulkMenu?.classList.remove("is-open");
  el.productBulkMenuBtn?.setAttribute("aria-expanded", "false");
}

function toggleProductBulkMenu() {
  if (isProductBulkMenuOpen()) closeProductBulkMenu();
  else openProductBulkMenu();
}

function onDocumentClickCloseBulkMenu(e) {
  if (e.target.closest("#productListPanel .bulk-actions-wrap")) return;
  closeProductBulkMenu();
}

function onProductListFilterChange() {
  productListState.search = el.productSearch?.value.trim().toLowerCase() || "";
  productListState.category = el.productCategoryFilter?.value || "";
  productListState.status = el.productStatusFilter?.value || "";
  productListState.sort = el.productSort?.value || "newest";
  productListState.page = 1;
  renderProductTable();
}

function onProductTableChange(e) {
  if (e.target.dataset.action !== "select-product") return;
  const id = e.target.dataset.id;
  if (!id) return;
  if (e.target.checked) productListState.selectedIds.add(id);
  else productListState.selectedIds.delete(id);
  updateProductSelectAllState();
}

function onProductSelectAllChange(e) {
  const pageItems = getProductPageItems();
  pageItems.forEach((p) => {
    if (e.target.checked) productListState.selectedIds.add(p.id);
    else productListState.selectedIds.delete(p.id);
  });
  renderProductTable();
}

function onProductBulkAction(e) {
  const action = e.target.dataset.bulk;
  if (!action) return;
  e.stopPropagation();
  closeProductBulkMenu();

  const selectedIds = getSelectedProductIds();
  if (!selectedIds.length) {
    alert("Vui lòng chọn ít nhất một sản phẩm.");
    return;
  }

  if (action === "export-selected") {
    const products = state.products.filter((p) => selectedIds.includes(p.id));
    exportProductsToExcel(products, "san-pham-da-chon");
    return;
  }

  if (action === "delete-selected") {
    deleteProductsBulk(selectedIds);
  }
}

function getSelectedProductIds() {
  return [...productListState.selectedIds];
}

function getProductPageItems() {
  const filtered = getFilteredProducts();
  const start = (productListState.page - 1) * productListState.pageSize;
  return filtered.slice(start, start + productListState.pageSize);
}

function updateProductSelectAllState() {
  if (!el.productSelectAll) return;
  const pageItems = getProductPageItems();
  const pageIds = pageItems.map((p) => p.id);
  const selectedOnPage = pageIds.filter((id) => productListState.selectedIds.has(id));
  el.productSelectAll.checked = pageIds.length > 0 && selectedOnPage.length === pageIds.length;
  el.productSelectAll.indeterminate =
    selectedOnPage.length > 0 && selectedOnPage.length < pageIds.length;
}

function getProductStockLabel(stock) {
  const type = getProductStockType(stock);
  if (type === "in-stock") return "Còn hàng";
  if (type === "low-stock") return "Sắp hết hàng";
  return "Hết hàng";
}

function exportProductsToExcel(products, filenamePrefix = "danh-sach-san-pham") {
  if (!products.length) {
    alert("Không có sản phẩm để xuất.");
    return;
  }
  if (typeof XLSX === "undefined") {
    alert("Thư viện Excel chưa tải xong. Vui lòng thử lại sau vài giây.");
    return;
  }

  const rows = products.map((p) => {
    const stock = getStock(p.id);
    return {
      "Tên sản phẩm": p.name || "",
      "Mã sản phẩm": p.code || "",
      Loại: p.category || "",
      "Đơn vị": p.unit || "",
      "Giá bán": Number(p.price || 0),
      "Giá vốn (BQ lô)": (() => {
        const s = getProductBatchCostSummary(p.id);
        return s.hasMultipleCosts ? `${s.display} (BQ ${Math.round(s.weightedAvg)})` : s.display;
      })(),
      "Lợi nhuận": getProductUnitProfit(p),
      "Tồn kho": stock,
      "Trạng thái": getProductStockLabel(stock),
    };
  });

  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Products");
  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${filenamePrefix}-${date}.xlsx`);
}

function deleteProductsBulk(ids) {
  const linkedOrders = state.orders.filter((o) => ids.includes(o.productId)).length;
  const warning = linkedOrders
    ? `Bạn chắc chắn muốn xóa ${ids.length} sản phẩm đã chọn? Có ${linkedOrders} đơn hàng liên quan cũng sẽ bị xóa.`
    : `Bạn chắc chắn muốn xóa ${ids.length} sản phẩm đã chọn?`;
  if (!confirm(warning)) return;

  state.products = state.products.filter((p) => !ids.includes(p.id));
  state.orders = state.orders.filter((o) => !ids.includes(o.productId));
  ids.forEach((id) => productListState.selectedIds.delete(id));
  saveState();
  renderAll();
}

function onProductPageSizeChange() {
  productListState.pageSize = Number(el.productPageSize?.value || 10);
  productListState.page = 1;
  renderProductTable();
}

function changeProductPage(delta) {
  const totalPages = getProductTotalPages(getFilteredProducts().length);
  productListState.page = Math.min(Math.max(1, productListState.page + delta), totalPages);
  renderProductTable();
}

function renderProductDashboard() {
  if (!el.productDashboard) return;
  const totalProducts = state.products.length;
  const lowStockCount = state.products.filter((p) => isLowStock(getStock(p.id))).length;
  const totalStock = state.products.reduce((sum, p) => sum + Math.max(0, getStock(p.id)), 0);
  const estimatedProfit = state.products.reduce((sum, p) => {
    const stock = Math.max(0, getStock(p.id));
    return sum + getProductUnitProfit(p) * stock;
  }, 0);

  const cards = [
    {
      label: "Tổng sản phẩm",
      value: totalProducts,
      hint: "Sản phẩm đang quản lý",
      icon: "📦",
      tone: "blue",
    },
    {
      label: "Sắp hết hàng",
      value: lowStockCount,
      hint: `Tồn kho dưới ${LOW_STOCK_THRESHOLD}`,
      icon: "⚠️",
      tone: "amber",
    },
    {
      label: "Tổng tồn kho",
      value: totalStock.toLocaleString("vi-VN"),
      hint: "Sản phẩm trong kho",
      icon: "🧰",
      tone: "green",
    },
    {
      label: "Lợi nhuận ước tính",
      value: money(estimatedProfit),
      hint: "(Giá bán − giá vốn BQ lô) × Tồn kho",
      icon: "📈",
      tone: "violet",
    },
  ];

  el.productDashboard.innerHTML = cards.map((item) => productKpiCard(item)).join("");
}

function productKpiCard(item) {
  return `<article class="card product-kpi-card tone-${item.tone}">
    <div class="product-kpi-icon-wrap">
      <span class="kpi-icon">${item.icon}</span>
    </div>
    <div class="product-kpi-content">
      <h3>${item.label}</h3>
      <strong>${item.value}</strong>
      <small>${item.hint}</small>
    </div>
  </article>`;
}

/** Thống kê giá vốn theo lô còn tồn (1 SP có thể nhiều lô, giá khác nhau). */
function getProductBatchCostSummary(productId) {
  if (!productId) {
    return { weightedAvg: 0, min: 0, max: 0, batchCount: 0, hasMultipleCosts: false, display: "—", detail: "" };
  }
  const batches = getBatchesByProduct(productId).filter((b) => Math.max(0, Number(b.qtyRemaining || 0)) > 0);
  const fallback = getBatchesByProduct(productId);
  const list = batches.length ? batches : fallback;
  if (!list.length) {
    return { weightedAvg: 0, min: 0, max: 0, batchCount: 0, hasMultipleCosts: false, display: "—", detail: "" };
  }

  let totalQty = 0;
  let totalCost = 0;
  const unitCosts = [];
  for (const b of list) {
    const q = Math.max(0, Number(b.qtyRemaining || 0));
    const c = Math.max(0, Number(b.unitCost || 0));
    if (batches.length && q <= 0) continue;
    const qty = batches.length ? q : Math.max(0, Number(b.qtyInitial || 0));
    if (qty <= 0 && batches.length) continue;
    const effectiveQty = batches.length ? q : qty || 1;
    totalQty += effectiveQty;
    totalCost += effectiveQty * c;
    unitCosts.push(c);
  }

  const weightedAvg = totalQty > 0 ? totalCost / totalQty : unitCosts[unitCosts.length - 1] || 0;
  const min = Math.min(...unitCosts);
  const max = Math.max(...unitCosts);
  const roundedCosts = [...new Set(unitCosts.map((c) => Math.round(c)))];
  const hasMultipleCosts = roundedCosts.length > 1;
  const activeCount = batches.length || list.length;

  let display = money(Math.round(weightedAvg));
  let detail = "";
  if (hasMultipleCosts) {
    display = `${money(min)} – ${money(max)}`;
    detail = `BQ ${money(Math.round(weightedAvg))} · ${activeCount} lô`;
  } else if (activeCount > 1) {
    detail = `${activeCount} lô · ${money(min)}`;
  }

  return {
    weightedAvg,
    min,
    max,
    batchCount: activeCount,
    hasMultipleCosts,
    display,
    detail,
  };
}

/** Giá vốn bình quân theo tồn còn của các lô (không lưu trên sản phẩm). */
function getProductBatchUnitCost(productId) {
  return getProductBatchCostSummary(productId).weightedAvg;
}

function formatProductBatchCostCell(productId) {
  const s = getProductBatchCostSummary(productId);
  if (s.display === "—") return "—";
  const detailHtml = s.detail
    ? `<small class="product-cost-detail" title="Giá vốn từng lô có thể khác nhau; khi bán chọn lô cụ thể">${escapeHtml(s.detail)}</small>`
    : "";
  return `<span class="product-cost-main">${escapeHtml(s.display)}</span>${detailHtml}`;
}

function getProductUnitProfit(product) {
  const cost = getProductBatchUnitCost(product.id);
  return Number(product.price || 0) - cost;
}

function ensureOpeningBatchForProduct(product, unitCost = 0) {
  const opening = Math.max(0, Number(product?.openingStock || 0));
  if (opening <= 0 || !product?.id) return;
  if (state.batches.some((b) => b.productId === product.id)) return;
  const code = normalizeCode(product.code || "SP");
  state.batches.push(
    normalizeBatchRecord({
      id: uid(),
      productId: product.id,
      lotCode: `LO-OPEN-${code}`,
      receivedAt: new Date().toISOString(),
      expiryDate: "",
      unitCost: Math.max(0, Number(unitCost) || 0),
      qtyInitial: opening,
      qtyRemaining: opening,
      warehouse: "main",
      sourceOrderCode: "",
      note: "Tồn đầu — cập nhật giá vốn tại Lô hàng",
    })
  );
}

function syncOrderItemUnitCostField() {
  const input = el.orderItemForm?.querySelector('[name="unitCost"]');
  if (!input) return;
  if (getOrderFormType() === "purchase" && orderBuilder.purchaseBatchMode !== "existing") {
    input.readOnly = false;
    input.classList.remove("input-readonly");
    return;
  }
  input.readOnly = true;
  input.classList.add("input-readonly");
  let cost = 0;
  if (getOrderFormType() === "sale") {
    const allocs = orderBuilder.saleAllocations.filter((a) => a.batchId && a.quantity > 0);
    cost = calcWeightedUnitCost(allocs);
    if (!cost && orderBuilder.saleAllocations[0]?.batchId) {
      cost = getBatchById(orderBuilder.saleAllocations[0].batchId)?.unitCost || 0;
    }
  } else if (orderBuilder.purchaseBatchMode === "existing" && orderBuilder.existingBatchId) {
    cost = getBatchById(orderBuilder.existingBatchId)?.unitCost || 0;
  }
  input.value = String(Math.round(cost));
}

function getProductStockType(stock) {
  const qty = Number(stock) || 0;
  if (qty <= 0) return "out-stock";
  if (qty < LOW_STOCK_THRESHOLD) return "low-stock";
  return "in-stock";
}

function isLowStock(stock) {
  const qty = Number(stock) || 0;
  return qty > 0 && qty < LOW_STOCK_THRESHOLD;
}

function getFilteredProducts() {
  let list = [...state.products];

  if (productListState.search) {
    const q = productListState.search;
    list = list.filter((p) => {
      const name = (p.name || "").toLowerCase();
      const code = (p.code || "").toLowerCase();
      return name.includes(q) || code.includes(q);
    });
  }

  if (productListState.category) {
    list = list.filter((p) => p.category === productListState.category);
  }

  if (productListState.status) {
    list = list.filter((p) => getProductStockType(getStock(p.id)) === productListState.status);
  }

  list.sort((a, b) => {
    switch (productListState.sort) {
      case "name-asc":
        return (a.name || "").localeCompare(b.name || "", "vi");
      case "stock-desc":
        return getStock(b.id) - getStock(a.id);
      case "price-desc":
        return Number(b.price || 0) - Number(a.price || 0);
      case "profit-desc":
        return getProductUnitProfit(b) - getProductUnitProfit(a);
      case "newest":
      default:
        return parseProductCodeNumber(b.code) - parseProductCodeNumber(a.code);
    }
  });

  return list;
}

function getProductTotalPages(totalItems) {
  return Math.max(1, Math.ceil(totalItems / productListState.pageSize));
}

function renderProductTable() {
  const filtered = getFilteredProducts();
  const total = filtered.length;
  const totalPages = getProductTotalPages(total);
  if (productListState.page > totalPages) productListState.page = totalPages;

  const start = (productListState.page - 1) * productListState.pageSize;
  const pageItems = filtered.slice(start, start + productListState.pageSize);
  const end = total ? start + pageItems.length : 0;

  el.productTable.innerHTML = pageItems.length
    ? pageItems
        .map((p) => {
          const stock = getStock(p.id);
          const profit = getProductUnitProfit(p);
          const costSummary = getProductBatchCostSummary(p.id);
          const checked = productListState.selectedIds.has(p.id) ? "checked" : "";
          const profitTitle = costSummary.hasMultipleCosts
            ? "Ước tính theo giá vốn bình quân các lô"
            : "";
          return `<tr>
      <td class="col-check">
        <input type="checkbox" data-action="select-product" data-id="${p.id}" ${checked} />
      </td>
      <td class="col-img">
        ${p.image
          ? `<img src="${escapeHtml(p.image)}" class="product-thumb" alt="" loading="lazy" />`
          : `<span class="product-thumb-placeholder" aria-hidden="true">📦</span>`}
      </td>
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.code || "-")}</td>
      <td>${escapeHtml(p.category)}</td>
      <td>${escapeHtml(p.unit)}</td>
      <td>${money(p.price)}</td>
      <td class="product-cost-cell">${formatProductBatchCostCell(p.id)}</td>
      <td class="profit-cell"${profitTitle ? ` title="${escapeHtml(profitTitle)}"` : ""}>${money(profit)}${costSummary.hasMultipleCosts ? '<small class="product-cost-detail">~BQ</small>' : ""}</td>
      <td>${stock}</td>
      <td>${stockStatus(stock)}</td>
      <td>${actionButtons("product", p.id, "labeled")}</td>
    </tr>`;
        })
        .join("")
    : `<tr><td colspan="12">Không có sản phẩm phù hợp</td></tr>`;

  updateProductSelectAllState();

  if (el.productPaginationInfo) {
    el.productPaginationInfo.textContent = total
      ? `Hiển thị ${start + 1} đến ${end} của ${total} sản phẩm`
      : "Hiển thị 0 đến 0 của 0 sản phẩm";
  }
  if (el.productPageIndicator) {
    el.productPageIndicator.textContent = `${productListState.page} / ${totalPages}`;
  }
  if (el.productPrevPage) el.productPrevPage.disabled = productListState.page <= 1;
  if (el.productNextPage) el.productNextPage.disabled = productListState.page >= totalPages;
}

function ensureCustomerCodes() {
  const used = new Set();
  state.customers.forEach((c) => {
    if (c.code) used.add(normalizeCode(c.code));
  });
  state.customers.forEach((c) => {
    if (!c.code) c.code = allocateCustomerCode("", used);
  });
}

function switchCustomerTypeTab(type) {
  customerListState.activeType = type === "supplier" ? "supplier" : "customer";
  customerListState.page = 1;
  document.querySelectorAll(".customer-type-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.customerType === customerListState.activeType);
  });
  if (el.customerListTitle) {
    el.customerListTitle.textContent =
      customerListState.activeType === "supplier" ? "Danh sách nhà cung cấp" : "Danh sách khách hàng";
  }
  renderCustomerDashboard();
  renderCustomerTable();
}

function getCustomerOrderStats(customerId) {
  const saleOrders = state.orders.filter((o) => o.customerId === customerId && o.type === "sale");
  const totalPurchase = saleOrders.reduce((sum, o) => {
    const qty = Number(o.quantity || 0);
    const amount = Number(o.amount ?? qty * Number(o.unitPrice || 0));
    return sum + amount;
  }, 0);
  const lastOrderDate = saleOrders.reduce((max, o) => {
    const t = new Date(o.date).getTime();
    return Number.isNaN(t) ? max : Math.max(max, t);
  }, 0);
  return { totalPurchase, lastOrderDate, orderCount: saleOrders.length };
}

function getCustomerStatusLabel(customerId) {
  const { orderCount } = getCustomerOrderStats(customerId);
  return orderCount > 0 ? "Hoạt động" : "Chưa giao dịch";
}

function customerStatusPill(customerId) {
  const label = getCustomerStatusLabel(customerId);
  const cls = label === "Hoạt động" ? "active-customer" : "inactive-customer";
  return `<span class="status-pill ${cls}">${label}</span>`;
}

function getTotalTransactionValue() {
  return state.orders
    .filter((o) => o.type === "sale")
    .reduce((sum, o) => {
      const qty = Number(o.quantity || 0);
      return sum + Number(o.amount ?? qty * Number(o.unitPrice || 0));
    }, 0);
}

function renderCustomerDashboard() {
  if (!el.customerDashboard) return;
  const customers = state.customers.filter((c) => (c.recordType || "customer") === "customer");
  const suppliers = state.customers.filter((c) => c.recordType === "supplier");
  const cards = [
    {
      label: "Tổng khách hàng",
      value: customers.length,
      hint: "Khách hàng đang quản lý",
      icon: "👥",
      tone: "blue",
    },
    {
      label: "Nhà cung cấp",
      value: suppliers.length,
      hint: "Đối tác cung cấp",
      icon: "🏭",
      tone: "amber",
    },
    {
      label: "Tổng giá trị giao dịch",
      value: money(getTotalTransactionValue()),
      hint: "Tổng đơn bán",
      icon: "💵",
      tone: "violet",
    },
  ];
  el.customerDashboard.innerHTML = cards.map((item) => productKpiCard(item)).join("");
}

function onCustomerListFilterChange() {
  customerListState.search = el.customerSearch?.value.trim().toLowerCase() || "";
  customerListState.source = el.customerSourceFilter?.value || "";
  customerListState.sort = el.customerSort?.value || "newest";
  customerListState.page = 1;
  renderCustomerTable();
}

function onCustomerPageSizeChange() {
  customerListState.pageSize = Number(el.customerPageSize?.value || 10);
  customerListState.page = 1;
  renderCustomerTable();
}

function changeCustomerPage(delta) {
  const totalPages = getCustomerTotalPages(getFilteredCustomers().length);
  customerListState.page = Math.min(Math.max(1, customerListState.page + delta), totalPages);
  renderCustomerTable();
}

function closeCustomerBulkMenu() {
  el.customerBulkMenu?.classList.remove("is-open");
  el.customerBulkMenuBtn?.setAttribute("aria-expanded", "false");
}

function toggleCustomerBulkMenu() {
  if (el.customerBulkMenu?.classList.contains("is-open")) closeCustomerBulkMenu();
  else {
    el.customerBulkMenu?.classList.add("is-open");
    el.customerBulkMenuBtn?.setAttribute("aria-expanded", "true");
  }
}

function onDocumentClickCloseCustomerBulkMenu(e) {
  if (e.target.closest("#customerListPanel .bulk-actions-wrap")) return;
  closeCustomerBulkMenu();
}

function onCustomerTableChange(e) {
  if (e.target.dataset.action !== "select-customer") return;
  const id = e.target.dataset.id;
  if (!id) return;
  if (e.target.checked) customerListState.selectedIds.add(id);
  else customerListState.selectedIds.delete(id);
  updateCustomerSelectAllState();
}

function onCustomerSelectAllChange(e) {
  getCustomerPageItems().forEach((c) => {
    if (e.target.checked) customerListState.selectedIds.add(c.id);
    else customerListState.selectedIds.delete(c.id);
  });
  renderCustomerTable();
}

function onCustomerBulkAction(e) {
  const action = e.target.dataset.bulk;
  if (!action) return;
  e.stopPropagation();
  closeCustomerBulkMenu();
  const selectedIds = [...customerListState.selectedIds];
  if (!selectedIds.length) {
    alert("Vui lòng chọn ít nhất một dòng.");
    return;
  }
  if (action === "export-selected") {
    exportCustomersToExcel(state.customers.filter((c) => selectedIds.includes(c.id)));
    return;
  }
  if (action === "delete-selected") deleteCustomersBulk(selectedIds);
}

function getFilteredCustomers() {
  let list = state.customers.filter((c) => (c.recordType || "customer") === customerListState.activeType);

  if (customerListState.search) {
    const q = customerListState.search;
    list = list.filter((c) => {
      const name = (c.name || "").toLowerCase();
      const phone = (c.phone || "").toLowerCase();
      const code = (c.code || "").toLowerCase();
      return name.includes(q) || phone.includes(q) || code.includes(q);
    });
  }

  if (customerListState.source) {
    list = list.filter((c) => (c.source || "khac") === customerListState.source);
  }

  list.sort((a, b) => {
    const statsA = getCustomerOrderStats(a.id);
    const statsB = getCustomerOrderStats(b.id);
    switch (customerListState.sort) {
      case "name-asc":
        return (a.name || "").localeCompare(b.name || "", "vi");
      case "purchase-desc":
        return statsB.totalPurchase - statsA.totalPurchase;
      case "order-desc":
        return statsB.lastOrderDate - statsA.lastOrderDate;
      case "newest":
      default:
        return parseCustomerCodeNumber(b.code) - parseCustomerCodeNumber(a.code);
    }
  });

  return list;
}

function getCustomerTotalPages(totalItems) {
  return Math.max(1, Math.ceil(totalItems / customerListState.pageSize));
}

function getCustomerPageItems() {
  const filtered = getFilteredCustomers();
  const start = (customerListState.page - 1) * customerListState.pageSize;
  return filtered.slice(start, start + customerListState.pageSize);
}

function updateCustomerSelectAllState() {
  if (!el.customerSelectAll) return;
  const pageItems = getCustomerPageItems();
  const pageIds = pageItems.map((c) => c.id);
  const selectedOnPage = pageIds.filter((id) => customerListState.selectedIds.has(id));
  el.customerSelectAll.checked = pageIds.length > 0 && selectedOnPage.length === pageIds.length;
  el.customerSelectAll.indeterminate =
    selectedOnPage.length > 0 && selectedOnPage.length < pageIds.length;
}

function exportCustomersToExcel(customers, filenamePrefix = "danh-sach-khach-hang") {
  if (!customers.length) {
    alert("Không có dữ liệu để xuất.");
    return;
  }
  if (typeof XLSX === "undefined") {
    alert("Thư viện Excel chưa tải xong.");
    return;
  }
  const rows = customers.map((c) => {
    const stats = getCustomerOrderStats(c.id);
    return {
      "Tên khách hàng": c.name || "",
      "Mã KH": c.code || "",
      "Loại đối tượng": getRecordTypeLabel(c.recordType),
      Nguồn: getSourceLabel(c.source),
      "Số điện thoại": c.phone || "",
      "Địa chỉ": c.address || "",
      Email: c.email || "",
      "Tổng mua": stats.totalPurchase,
      "Đơn gần nhất": stats.lastOrderDate ? formatDate(new Date(stats.lastOrderDate).toISOString()) : "",
      "Trạng thái": getCustomerStatusLabel(c.id),
      "Ghi chú": c.note || "",
    };
  });
  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Customers");
  XLSX.writeFile(workbook, `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function deleteCustomersBulk(ids) {
  const linkedOrders = state.orders.filter((o) => ids.includes(o.customerId)).length;
  const warning = linkedOrders
    ? `Bạn chắc chắn muốn xóa ${ids.length} đối tượng? Có ${linkedOrders} đơn liên quan sẽ bỏ liên kết khách hàng.`
    : `Bạn chắc chắn muốn xóa ${ids.length} đối tượng?`;
  if (!confirm(warning)) return;
  state.customers = state.customers.filter((c) => !ids.includes(c.id));
  state.orders.forEach((o) => {
    if (ids.includes(o.customerId)) o.customerId = "";
  });
  ids.forEach((id) => customerListState.selectedIds.delete(id));
  saveState();
  renderAll();
}

function renderCustomerTable() {
  const filtered = getFilteredCustomers();
  const total = filtered.length;
  const totalPages = getCustomerTotalPages(total);
  if (customerListState.page > totalPages) customerListState.page = totalPages;

  const start = (customerListState.page - 1) * customerListState.pageSize;
  const pageItems = filtered.slice(start, start + customerListState.pageSize);
  const end = total ? start + pageItems.length : 0;

  el.customerTable.innerHTML = pageItems.length
    ? pageItems
        .map((c) => {
          const stats = getCustomerOrderStats(c.id);
          const checked = customerListState.selectedIds.has(c.id) ? "checked" : "";
          return `<tr>
      <td class="col-check"><input type="checkbox" data-action="select-customer" data-id="${c.id}" ${checked} /></td>
      <td>${escapeHtml(c.name)}</td>
      <td>${escapeHtml(c.code || "-")}</td>
      <td>${escapeHtml(getRecordTypeLabel(c.recordType))}</td>
      <td>${escapeHtml(getSourceLabel(c.source))}</td>
      <td>${escapeHtml(c.phone)}</td>
      <td>${escapeHtml(c.address)}</td>
      <td>${money(stats.totalPurchase)}</td>
      <td>${stats.lastOrderDate ? formatDate(new Date(stats.lastOrderDate).toISOString()) : "-"}</td>
      <td>${customerStatusPill(c.id)}</td>
      <td>${actionButtons("customer", c.id, "labeled")}</td>
    </tr>`;
        })
        .join("")
    : `<tr><td colspan="11">Không có dữ liệu phù hợp</td></tr>`;

  updateCustomerSelectAllState();
  if (el.customerPaginationInfo) {
    el.customerPaginationInfo.textContent = total
      ? `Hiển thị ${start + 1} đến ${end} của ${total} đối tượng`
      : "Hiển thị 0 đến 0 của 0 đối tượng";
  }
  if (el.customerPageIndicator) {
    el.customerPageIndicator.textContent = `${customerListState.page} / ${totalPages}`;
  }
  if (el.customerPrevPage) el.customerPrevPage.disabled = customerListState.page <= 1;
  if (el.customerNextPage) el.customerNextPage.disabled = customerListState.page >= totalPages;
}

function normalizeBatchRecord(batch) {
  if (!batch.warehouse) batch.warehouse = "main";
  if (batch.expiryDate === undefined) batch.expiryDate = "";
  return batch;
}

function getStockAllocationPolicy() {
  const v = localStorage.getItem(STOCK_ALLOC_POLICY_KEY);
  return v === "fefo" ? "fefo" : "fifo";
}

function setStockAllocationPolicy(policy) {
  localStorage.setItem(STOCK_ALLOC_POLICY_KEY, policy === "fefo" ? "fefo" : "fifo");
}

function compareBatchesForAllocation(a, b) {
  const policy = getStockAllocationPolicy();
  if (policy === "fefo") {
    const ea = a.expiryDate ? new Date(a.expiryDate).getTime() : Number.MAX_SAFE_INTEGER;
    const eb = b.expiryDate ? new Date(b.expiryDate).getTime() : Number.MAX_SAFE_INTEGER;
    if (ea !== eb) return ea - eb;
  }
  return new Date(a.receivedAt) - new Date(b.receivedAt);
}

function getDaysUntilExpiry(batch) {
  if (!batch?.expiryDate) return null;
  const end = new Date(batch.expiryDate);
  if (Number.isNaN(end.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.ceil((end - today) / 86400000);
}

function getBatchStatus(batch) {
  const remaining = Math.max(0, Number(batch.qtyRemaining || 0));
  const initial = Math.max(0, Number(batch.qtyInitial || 0));
  if (remaining <= 0) return "out";
  const days = getDaysUntilExpiry(batch);
  if (days !== null && days <= NEAR_EXPIRY_DAYS) return "near_expiry";
  const lowByQty = remaining <= LOW_STOCK_THRESHOLD;
  const lowByRatio = initial > 0 && remaining / initial <= BATCH_LOW_STOCK_RATIO;
  if (lowByQty || lowByRatio) return "low";
  return "in_stock";
}

function getBatchStatusLabel(status) {
  const map = {
    in_stock: "Còn hàng",
    low: "Sắp hết",
    near_expiry: "Gần hết hạn",
    out: "Đã hết",
  };
  return map[status] || status;
}

function getBatchSupplierName(batch) {
  if (!batch.sourceOrderCode) return batch.sourceSupplier || "—";
  const purchase = state.orders.find(
    (o) =>
      o.type === "purchase" &&
      o.orderCode === batch.sourceOrderCode &&
      (o.status || "draft") !== "draft" &&
      o.status !== "cancelled"
  );
  if (!purchase?.customerId) return batch.sourceSupplier || "—";
  const partner = state.customers.find((c) => c.id === purchase.customerId);
  return partner?.name || batch.sourceSupplier || "—";
}

function batchInMonth(batch, month) {
  if (!month) return true;
  const d = new Date(batch.receivedAt);
  if (Number.isNaN(d.getTime())) return false;
  return d.toISOString().slice(0, 7) === month;
}

function initInventoryPeriodFilters() {
  resetInventoryPeriodFilters();
}

function resetInventoryPeriodDefaults(scope) {
  resetScopedPeriodDefaults(scope, getInventoryPeriodRefs());
}

function resetInventoryPeriodFilters() {
  if (el.inventoryPeriodScope) el.inventoryPeriodScope.value = "all";
  resetInventoryPeriodDefaults("all");
  updateInventoryPeriodUI();
}

function updateInventoryPeriodUI() {
  updateScopedPeriodUI(el.inventoryPeriodScope, getInventoryPeriodRefs());
}

function batchMatchesInventoryPeriod(batch) {
  return matchesScopedPeriod(batch.receivedAt, getInventoryPeriodRefs());
}

function onInventoryPeriodScopeChange() {
  const scope = el.inventoryPeriodScope?.value || "all";
  resetInventoryPeriodDefaults(scope);
  updateInventoryPeriodUI();
  onInventoryPeriodFilterChange();
}

function onInventoryPeriodFilterChange() {
  inventoryListState.page = 1;
  renderInventoryPage();
}

function getInventoryRows() {
  const q = inventoryListState.search.trim().toLowerCase();

  return state.batches
    .map((batch) => {
      normalizeBatchRecord(batch);
      const product = state.products.find((p) => p.id === batch.productId);
      const status = getBatchStatus(batch);
      return { batch, product, status };
    })
    .filter(({ batch, product, status }) => {
      if (!batchMatchesInventoryPeriod(batch)) return false;
      if (inventoryListState.category && product?.category !== inventoryListState.category) return false;
      if (inventoryListState.warehouse && batch.warehouse !== inventoryListState.warehouse) return false;
      if (inventoryListState.status && status !== inventoryListState.status) return false;
      if (inventoryListState.onlyAvailable && batch.qtyRemaining <= 0) return false;
      if (inventoryListState.nearExpiry && status !== "near_expiry") return false;
      if (!q) return true;
      const hay = [
        batch.lotCode,
        product?.name,
        product?.code,
        product?.category,
        batch.sourceOrderCode,
        batch.note,
        WAREHOUSE_LABELS[batch.warehouse],
        getBatchSupplierName(batch),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    })
    .sort((a, b) => compareBatchesForAllocation(a.batch, b.batch));
}

function getInventorySnapshotMetrics(batches) {
  const list = batches || state.batches;
  const totalLots = list.length;
  const availableLots = list.filter((b) => b.qtyRemaining > 0).length;
  const lowLots = list.filter((b) => getBatchStatus(b) === "low").length;
  const nearExpiryLots = list.filter((b) => getBatchStatus(b) === "near_expiry").length;
  const totalUnits = list.reduce((s, b) => s + Math.max(0, b.qtyRemaining), 0);
  return { totalLots, availableLots, lowLots, nearExpiryLots, totalUnits };
}

function getInventoryMonthMetrics(month) {
  const inMonth = state.batches.filter((b) => batchInMonth(b, month));
  const prevMonth = getPreviousMonth(month);
  const inPrev = state.batches.filter((b) => batchInMonth(b, prevMonth));
  const cur = getInventorySnapshotMetrics(inMonth);
  const prev = getInventorySnapshotMetrics(inPrev);
  return {
    cur,
    deltas: {
      totalLots: pct(cur.totalLots, prev.totalLots),
      availableLots: pct(cur.availableLots, prev.availableLots),
      lowLots: pct(cur.lowLots, prev.lowLots),
      nearExpiryLots: pct(cur.nearExpiryLots, prev.nearExpiryLots),
      totalUnits: pct(cur.totalUnits, prev.totalUnits),
    },
  };
}

function populateInventoryCategoryFilter() {
  if (!el.inventoryCategoryFilter) return;
  const prev = el.inventoryCategoryFilter.value;
  const cats = [...new Set(state.products.map((p) => p.category).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "vi")
  );
  el.inventoryCategoryFilter.innerHTML =
    `<option value="">Danh mục</option>` +
    cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  if (prev && cats.includes(prev)) el.inventoryCategoryFilter.value = prev;
}

function renderInventoryQuickOverview() {
  if (!el.inventoryQuickOverview) return;
  const nearExpiry = state.batches.filter((b) => getBatchStatus(b) === "near_expiry").length;
  const totalValue = state.batches.reduce(
    (s, b) => s + Math.max(0, b.qtyRemaining) * Math.max(0, Number(b.unitCost || 0)),
    0
  );
  const byWarehouse = {};
  state.batches.forEach((b) => {
    const w = b.warehouse || "main";
    byWarehouse[w] = (byWarehouse[w] || 0) + 1;
  });
  const topWh = Object.entries(byWarehouse).sort((a, b) => b[1] - a[1])[0];
  const topLabel = topWh ? `${WAREHOUSE_LABELS[topWh[0]] || topWh[0]} (${topWh[1]} lô)` : "—";

  el.inventoryQuickOverview.innerHTML = `
    <div class="inventory-quick-item">
      <div class="inventory-quick-icon red" aria-hidden="true">⏰</div>
      <div class="inventory-quick-body">
        <strong>${nearExpiry} lô</strong>
        <span>Lô gần hết hạn (trong ${NEAR_EXPIRY_DAYS} ngày)</span>
      </div>
    </div>
    <div class="inventory-quick-item">
      <div class="inventory-quick-icon green" aria-hidden="true">💰</div>
      <div class="inventory-quick-body">
        <strong>${money(totalValue)}</strong>
        <span>Tổng giá trị tồn (theo giá vốn)</span>
      </div>
    </div>
    <div class="inventory-quick-item">
      <div class="inventory-quick-icon blue" aria-hidden="true">🏭</div>
      <div class="inventory-quick-body">
        <strong>${escapeHtml(topLabel)}</strong>
        <span>Kho có nhiều lô nhất</span>
      </div>
    </div>`;
}

function renderInventoryDashboard() {
  if (!el.inventoryDashboard) return;
  populateInventoryCategoryFilter();
  const periodBatches = state.batches.filter((b) => {
    normalizeBatchRecord(b);
    return batchMatchesInventoryPeriod(b);
  });
  const snap = getInventorySnapshotMetrics(periodBatches);
  el.inventoryDashboard.innerHTML = [
    { label: "Tổng số lô", value: snap.totalLots, icon: "📋", tone: "blue" },
    { label: "Lô còn hàng", value: snap.availableLots, icon: "✅", tone: "green" },
    { label: "Lô sắp hết", value: snap.lowLots, icon: "⚠️", tone: "amber" },
    { label: "Lô gần hết hạn", value: snap.nearExpiryLots, icon: "⏰", tone: "red" },
    { label: "Tổng tồn (SP)", value: snap.totalUnits.toLocaleString("vi-VN"), icon: "📦", tone: "teal" },
  ]
    .map((item) => inventoryKpiCard(item, false))
    .join("");
}

function inventoryKpiCard(item, showDelta = true) {
  const deltaHtml = showDelta
    ? (() => {
        const rawDelta = item.delta ?? 0;
        const displayDelta = item.invertDelta ? -rawDelta : rawDelta;
        const isUp = displayDelta >= 0;
        const arrow = isUp ? "↑" : "↓";
        const deltaText = `${arrow} ${Math.abs(displayDelta).toFixed(0)}% so với tháng trước`;
        return `<small class="${isUp ? "up" : "down"}">${deltaText}</small>`;
      })()
    : "";
  return `<article class="card overview-kpi-card tone-${item.tone}">
    <div class="overview-kpi-icon-wrap" aria-hidden="true">${item.icon}</div>
    <div class="overview-kpi-body">
      <h3>${item.label}</h3>
      <strong>${item.value}</strong>
      ${deltaHtml}
    </div>
  </article>`;
}

function formatExpiryCell(batch) {
  if (!batch.expiryDate) return `<span class="inventory-expiry-sub muted">—</span>`;
  const days = getDaysUntilExpiry(batch);
  const dateStr = formatDate(batch.expiryDate);
  if (days === null) return escapeHtml(dateStr);
  if (days < 0) {
    return `${escapeHtml(dateStr)}<span class="inventory-expiry-sub danger">Hết hạn</span>`;
  }
  if (days <= NEAR_EXPIRY_DAYS) {
    return `${escapeHtml(dateStr)}<span class="inventory-expiry-sub warn">Còn ${days} ngày</span>`;
  }
  return `${escapeHtml(dateStr)}<span class="inventory-expiry-sub muted">Còn ${days} ngày</span>`;
}

function renderInventoryTable() {
  if (!el.inventoryTable) return;
  const allRows = getInventoryRows();
  const total = allRows.length;
  const totalPages = Math.max(1, Math.ceil(total / inventoryListState.pageSize));
  if (inventoryListState.page > totalPages) inventoryListState.page = totalPages;
  const start = (inventoryListState.page - 1) * inventoryListState.pageSize;
  const pageRows = allRows.slice(start, start + inventoryListState.pageSize);

  el.inventoryTable.innerHTML = pageRows.length
    ? pageRows
        .map(({ batch, product, status }) => {
          const low = status === "low";
          return `<tr>
        <td><button type="button" class="inventory-lot-link" data-action="view-batch" data-id="${batch.id}">${escapeHtml(batch.lotCode)}</button></td>
        <td>
          <div class="inventory-product-cell">
            <span class="inventory-product-thumb" aria-hidden="true">📦</span>
            <span>${escapeHtml(product?.name || "—")}</span>
          </div>
        </td>
        <td>${escapeHtml(product?.code || "—")}</td>
        <td>${escapeHtml(product?.category || "—")}</td>
        <td>${escapeHtml(WAREHOUSE_LABELS[batch.warehouse] || batch.warehouse)}</td>
        <td>${formatDate(batch.receivedAt)}</td>
        <td>${money(batch.unitCost)}</td>
        <td><span class="${low ? "text-warn" : ""}">${batch.qtyRemaining}</span> / ${batch.qtyInitial}</td>
        <td><span class="batch-status-pill ${status}">${getBatchStatusLabel(status)}</span></td>
        <td>${escapeHtml(batch.note || "—")}</td>
        <td class="inventory-row-actions">
          <button type="button" class="btn-inline icon-action" title="Xem" data-action="view-batch" data-id="${batch.id}">👁</button>
          <button type="button" class="btn-inline icon-action" title="Sửa" data-action="edit-batch" data-id="${batch.id}">✏️</button>
          <button type="button" class="btn-inline icon-action" title="Lịch sử" data-action="history-batch" data-id="${batch.id}">🕐</button>
        </td>
      </tr>`;
        })
        .join("")
    : `<tr><td colspan="11">Chưa có lô tồn kho</td></tr>`;

  if (el.inventoryPaginationInfo) {
    const end = total ? Math.min(start + pageRows.length, total) : 0;
    el.inventoryPaginationInfo.textContent = total
      ? `Hiển thị ${start + 1} đến ${end} của ${total} lô`
      : "Hiển thị 0 đến 0 của 0 lô";
  }
  if (el.inventoryPageIndicator) {
    el.inventoryPageIndicator.textContent = `${inventoryListState.page} / ${totalPages}`;
  }
  if (el.inventoryPrevPage) el.inventoryPrevPage.disabled = inventoryListState.page <= 1;
  if (el.inventoryNextPage) el.inventoryNextPage.disabled = inventoryListState.page >= totalPages;
}

function renderInventoryPage() {
  populateInventoryBatchProductSelect();
  renderInventoryDashboard();
  renderInventoryTable();
  renderInventoryQuickOverview();
}

function populateInventoryBatchProductSelect() {
  const select = el.inventoryCreateBatchForm?.querySelector('[name="productId"]');
  if (!select) return;
  const prev = select.value;
  const products = [...state.products].sort((a, b) => (a.name || "").localeCompare(b.name || "", "vi"));
  select.innerHTML =
    `<option value="">Chọn sản phẩm</option>` +
    products
      .map(
        (p) =>
          `<option value="${p.id}">${escapeHtml(p.name)} (${escapeHtml(p.code || "—")})</option>`
      )
      .join("");
  if (prev && products.some((p) => p.id === prev)) select.value = prev;
}

function resetInventoryCreateBatchFormDefaults() {
  const form = el.inventoryCreateBatchForm;
  if (!form) return;
  const receivedAt = form.querySelector('[name="receivedAt"]');
  if (receivedAt) receivedAt.value = new Date().toISOString().slice(0, 10);
  const qty = form.querySelector('[name="quantity"]');
  if (qty) qty.value = "1";
  const unitCost = form.querySelector('[name="unitCost"]');
  if (unitCost) unitCost.value = "0";
  const warehouse = form.querySelector('[name="warehouse"]');
  if (warehouse) warehouse.value = "main";
}

function syncInventoryFiltersFromDom() {
  inventoryListState.search = el.inventorySearch?.value.trim() || "";
  inventoryListState.category = el.inventoryCategoryFilter?.value || "";
  inventoryListState.warehouse = el.inventoryWarehouseFilter?.value || "";
  inventoryListState.status = el.inventoryStatusFilter?.value || "";
  inventoryListState.onlyAvailable = !!el.inventoryOnlyAvailable?.checked;
  inventoryListState.nearExpiry = !!el.inventoryNearExpiry?.checked;
}

function onInventoryFilterChange() {
  syncInventoryFiltersFromDom();
  inventoryListState.page = 1;
  renderInventoryTable();
}

function onInventoryPageSizeChange() {
  inventoryListState.pageSize = Number(el.inventoryPageSize?.value || 10);
  inventoryListState.page = 1;
  renderInventoryTable();
}

function changeInventoryPage(delta) {
  inventoryListState.page += delta;
  renderInventoryTable();
}

function onInventoryTableClick(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  if (!id) return;
  if (action === "history-batch") openBatchHistoryModal(id);
  else if (action === "edit-batch") openBatchFormModal(id);
  else if (action === "view-batch") openBatchFormModal(id, true);
}

function getBatchHistory(batchId) {
  const events = [];
  state.orders.forEach((o) => {
    if ((o.status || "draft") === "draft" || o.status === "cancelled") return;
    (o.batchAllocations || []).forEach((a) => {
      if (a.batchId !== batchId) return;
      const product = state.products.find((p) => p.id === o.productId);
      const partner =
        o.customerId && state.customers.find((c) => c.id === o.customerId)?.name;
      events.push({
        date: o.date,
        type: o.type,
        orderCode: o.orderCode || "—",
        quantity: Number(a.quantity || 0),
        unitCost: Number(a.unitCost || 0),
        partner: partner || "—",
        productName: product?.name || "—",
      });
    });
  });
  return events.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function openBatchHistoryModal(batchId) {
  const batch = getBatchById(batchId);
  if (!batch || !el.batchHistoryModal) return;
  const product = state.products.find((p) => p.id === batch.productId);
  const events = getBatchHistory(batchId);
  el.batchHistoryTitle.textContent = `Lịch sử lô ${batch.lotCode}`;
  const rows = events.length
    ? events
        .map(
          (ev) => `<tr>
        <td>${formatDate(ev.date)}</td>
        <td>${ev.type === "purchase" ? "Nhập" : "Xuất"}</td>
        <td>${escapeHtml(ev.orderCode)}</td>
        <td>${ev.quantity}</td>
        <td>${money(ev.unitCost)}</td>
        <td>${escapeHtml(ev.partner)}</td>
      </tr>`
        )
        .join("")
    : `<tr><td colspan="6">Chưa có giao dịch nhập/xuất cho lô này</td></tr>`;

  el.batchHistoryBody.innerHTML = `
    <p class="batch-history-meta">
      <strong>${escapeHtml(product?.name || "—")}</strong> ·
      Tồn ${batch.qtyRemaining}/${batch.qtyInitial} ·
      Nhập ${formatDate(batch.receivedAt)}${batch.expiryDate ? ` · HSD ${formatDate(batch.expiryDate)}` : ""}
    </p>
    <table class="batch-history-table">
      <thead><tr><th>Ngày</th><th>Loại</th><th>Mã đơn</th><th>SL</th><th>Giá vốn</th><th>Đối tác</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  el.batchHistoryModal.classList.add("open");
  el.batchHistoryModal.setAttribute("aria-hidden", "false");
}

function closeBatchHistoryModal() {
  el.batchHistoryModal?.classList.remove("open");
  el.batchHistoryModal?.setAttribute("aria-hidden", "true");
}

function openBatchFormModal(batchId, viewOnly = false) {
  const batch = getBatchById(batchId);
  if (!batch || !el.batchForm) return;
  const product = state.products.find((p) => p.id === batch.productId);
  el.batchFormTitle.textContent = viewOnly ? `Chi tiết lô ${batch.lotCode}` : `Sửa lô ${batch.lotCode}`;
  const disabled = viewOnly ? "disabled" : "";
  el.batchForm.innerHTML = `
    <label class="field-label"><span>Mã lô</span>
      <input name="lotCode" value="${escapeHtml(batch.lotCode)}" ${disabled} required />
    </label>
    <label class="field-label"><span>Sản phẩm</span>
      <input value="${escapeHtml(product?.name || "")}" disabled />
    </label>
    <label class="field-label"><span>Kho</span>
      <select name="warehouse" ${disabled}>
        <option value="main" ${batch.warehouse === "main" ? "selected" : ""}>Kho chính</option>
        <option value="secondary" ${batch.warehouse === "secondary" ? "selected" : ""}>Kho phụ</option>
      </select>
    </label>
    <label class="field-label"><span>Ngày nhập</span>
      <input type="date" name="receivedAt" value="${escapeHtml((batch.receivedAt || "").slice(0, 10))}" ${disabled} />
    </label>
    <label class="field-label"><span>Hạn sử dụng</span>
      <input type="date" name="expiryDate" value="${escapeHtml((batch.expiryDate || "").slice(0, 10))}" ${disabled} />
    </label>
    <label class="field-label"><span>Giá vốn (VND)</span>
      <input type="number" value="${batch.unitCost}" disabled />
    </label>
    <label class="field-label"><span>Tồn còn / Ban đầu</span>
      <input value="${batch.qtyRemaining} / ${batch.qtyInitial}" disabled />
    </label>
    <label class="field-label"><span>Ghi chú</span>
      <textarea name="note" ${disabled}>${escapeHtml(batch.note || "")}</textarea>
    </label>
    ${viewOnly ? "" : '<button type="submit" class="submit-btn">Lưu thay đổi</button>'}
    <button type="button" class="btn-muted" data-action="batch-history-from-form" data-id="${batch.id}">🕐 Xem lịch sử nhập/xuất</button>`;
  el.batchForm.dataset.batchId = batchId;
  delete el.batchForm.dataset.mode;
  el.batchFormModal.classList.add("open");
  el.batchFormModal.setAttribute("aria-hidden", "false");
  el.batchForm.querySelector("[data-action=batch-history-from-form]")?.addEventListener("click", () => {
    closeBatchFormModal();
    openBatchHistoryModal(batchId);
  });
}

function closeBatchFormModal() {
  el.batchFormModal?.classList.remove("open");
  el.batchFormModal?.setAttribute("aria-hidden", "true");
  if (el.batchForm) {
    el.batchForm.innerHTML = "";
    delete el.batchForm.dataset.batchId;
    delete el.batchForm.dataset.mode;
  }
}

function onSubmitBatchForm(e) {
  e.preventDefault();
  const batchId = el.batchForm?.dataset.batchId;
  const batch = getBatchById(batchId);
  if (!batch) return;
  const form = new FormData(el.batchForm);
  const lotCode = form.get("lotCode")?.toString().trim();
  if (!lotCode) {
    alert("Nhập mã lô.");
    return;
  }
  const dup = state.batches.some(
    (b) => b.id !== batch.id && b.lotCode.toUpperCase() === lotCode.toUpperCase()
  );
  if (dup) {
    alert("Mã lô đã tồn tại.");
    return;
  }
  batch.lotCode = lotCode.toUpperCase();
  batch.warehouse = form.get("warehouse")?.toString() || "main";
  const receivedAt = form.get("receivedAt")?.toString();
  if (receivedAt) batch.receivedAt = new Date(receivedAt).toISOString();
  const expiry = form.get("expiryDate")?.toString();
  batch.expiryDate = expiry ? new Date(expiry).toISOString() : "";
  batch.note = form.get("note")?.toString().trim() || "";
  saveState();
  closeBatchFormModal();
  renderInventoryPage();
}

function onSubmitInventoryCreateBatchForm(e) {
  e.preventDefault();
  const formEl = el.inventoryCreateBatchForm;
  if (!formEl) return;
  if (!state.products.length) {
    alert("Chưa có sản phẩm. Thêm sản phẩm trước khi nhập lô.");
    return;
  }
  const form = new FormData(formEl);
  const productId = form.get("productId")?.toString();
  const product = state.products.find((p) => p.id === productId);
  if (!product) {
    alert("Chọn sản phẩm.");
    return;
  }
  const qty = Math.max(0, Number(form.get("quantity")) || 0);
  if (qty <= 0) {
    alert("Số lượng phải lớn hơn 0.");
    return;
  }
  const unitCost = Math.max(0, Number(form.get("unitCost")) || 0);
  let lotCode = generateLotCode(productId);
  if (state.batches.some((b) => b.lotCode.toUpperCase() === lotCode)) {
    lotCode = `${lotCode}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
  }
  const receivedRaw = form.get("receivedAt")?.toString();
  state.batches.push(
    normalizeBatchRecord({
      id: uid(),
      productId,
      lotCode,
      receivedAt: receivedRaw ? new Date(receivedRaw).toISOString() : new Date().toISOString(),
      expiryDate: "",
      unitCost,
      qtyInitial: qty,
      qtyRemaining: qty,
      warehouse: form.get("warehouse")?.toString() || "main",
      sourceOrderCode: "",
      note: form.get("note")?.toString().trim() || "",
    })
  );
  saveState();
  formEl.reset();
  resetInventoryCreateBatchFormDefaults();
  renderInventoryPage();
  el.inventoryBatchFormPanel?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function exportBatchesToExcel(rows) {
  if (typeof XLSX === "undefined") {
    alert("Thư viện Excel chưa tải xong.");
    return;
  }
  const data = rows.map(({ batch, product, status }) => ({
    "Mã lô": batch.lotCode,
    "Sản phẩm": product?.name || "",
    SKU: product?.code || "",
    "Danh mục": product?.category || "",
    Kho: WAREHOUSE_LABELS[batch.warehouse] || batch.warehouse,
    "Ngày nhập": formatDate(batch.receivedAt),
    HSD: batch.expiryDate ? formatDate(batch.expiryDate) : "",
    "Giá vốn": batch.unitCost,
    "Tồn còn": batch.qtyRemaining,
    "Ban đầu": batch.qtyInitial,
    "Trạng thái": getBatchStatusLabel(status),
    "Nguồn nhập": getBatchSupplierName(batch),
    "Mã đơn nguồn": batch.sourceOrderCode || "",
    "Ghi chú": batch.note || "",
  }));
  const sheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Batches");
  XLSX.writeFile(workbook, `ton-kho-lo-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function openBatchImportModal() {
  importModalMode = "batches";
  if (el.importModalTitle) el.importModalTitle.textContent = "Import lô hàng từ Excel";
  if (el.importModalDesc) {
    el.importModalDesc.textContent =
      "File cần cột: Mã lô, Mã SP (hoặc Tên SP), Số lượng, Giá vốn, Ngày nhập, HSD, Kho, Ghi chú.";
  }
  el.importFile.value = "";
  el.importModal?.classList.add("open");
  el.importModal?.setAttribute("aria-hidden", "false");
}

function importBatches(rows) {
  let added = 0;
  rows.forEach((row) => {
    const lotCode = String(row["Mã lô"] || row.lotCode || "").trim();
    const code = String(row["Mã SP"] || row.SKU || row.code || "").trim();
    const name = String(row["Tên SP"] || row.name || "").trim();
    const qty = Math.max(0, Number(row["Số lượng"] || row.qty || 0));
    if (!lotCode || !qty) return;
    const product =
      state.products.find((p) => normalizeCode(p.code) === normalizeCode(code)) ||
      state.products.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (!product) return;
    if (state.batches.some((b) => b.lotCode.toUpperCase() === lotCode.toUpperCase())) return;
    const whRaw = String(row.Kho || row.warehouse || "main").toLowerCase();
    const warehouse = whRaw.includes("phụ") || whRaw === "secondary" ? "secondary" : "main";
    const receivedRaw = row["Ngày nhập"] || row.receivedAt;
    const expiryRaw = row.HSD || row.expiryDate;
    state.batches.push(
      normalizeBatchRecord({
        id: uid(),
        productId: product.id,
        lotCode: lotCode.toUpperCase(),
        receivedAt: receivedRaw ? new Date(receivedRaw).toISOString() : new Date().toISOString(),
        expiryDate: expiryRaw ? new Date(expiryRaw).toISOString() : "",
        unitCost: Math.max(0, Number(row["Giá vốn"] || row.unitCost || 0)),
        qtyInitial: qty,
        qtyRemaining: qty,
        warehouse,
        sourceOrderCode: "",
        note: String(row["Ghi chú"] || row.note || "").trim(),
      })
    );
    added += 1;
  });
  return added;
}

async function printBatchLabels(rows) {
  if (!rows.length) {
    alert("Không có lô để in.");
    return;
  }
  if (typeof QRCode === "undefined") {
    alert("Thư viện QR chưa tải xong. Thử lại sau vài giây.");
    return;
  }
  let sheet = document.getElementById("batchPrintSheet");
  if (!sheet) {
    sheet = document.createElement("div");
    sheet.id = "batchPrintSheet";
    sheet.className = "batch-print-sheet";
    document.body.appendChild(sheet);
  }
  const cards = await Promise.all(
    rows.slice(0, 40).map(async ({ batch, product }) => {
      const payload = JSON.stringify({ lot: batch.lotCode, sku: product?.code || "" });
      const dataUrl = await QRCode.toDataURL(payload, { width: 120, margin: 1 });
      return `<div class="batch-label-card">
        <img src="${dataUrl}" width="120" height="120" alt="QR ${escapeHtml(batch.lotCode)}" />
        <strong>${escapeHtml(batch.lotCode)}</strong>
        <small>${escapeHtml(product?.name || "")}</small>
        <small>${batch.qtyRemaining} / ${batch.qtyInitial} SP</small>
      </div>`;
    })
  );
  sheet.innerHTML = `<div class="batch-label-grid">${cards.join("")}</div>`;
  window.print();
}

function renderOrderDashboard() {
  if (!el.orderDashboard) return;
  const metrics = getTodayOrderMetrics();
  const cards = [
    {
      label: "Đơn bán",
      value: metrics.saleCount,
      valueType: "count",
      hint: "Số đơn bán",
      tone: "blue",
      icon: "sale",
    },
    {
      label: "Đơn nhập",
      value: metrics.purchaseCount,
      valueType: "count",
      hint: "Số đơn nhập",
      tone: "amber",
      icon: "purchase",
    },
    {
      label: "Doanh thu",
      value: moneyKpiDisplay(metrics.revenue),
      valueType: "money",
      hint: "Tổng doanh thu đơn bán",
      tone: "green",
      icon: "revenue",
    },
    {
      label: "Lợi nhuận tạm tính",
      value: moneyKpiDisplay(metrics.profit),
      valueType: "money",
      hint: "Lợi nhuận đơn bán",
      tone: "violet",
      icon: "profit",
    },
  ];
  el.orderDashboard.innerHTML = cards.map((item) => orderKpiCard(item)).join("");
}

function orderKpiMainIcon(name) {
  const icons = {
    sale: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 9V7a5 5 0 0 1 10 0v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6 9h12l-1.2 11H7.2L6 9Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 13h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    purchase: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 8h16l-1.2 12H5.2L4 8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 12h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    revenue: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 10V8.2C9 6.1 10.3 4.5 12 4.5s3 1.6 3 3.7V10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8 10h8l-.9 10.5H8.9L8 10Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 13.8c-1.1 0-2 .45-2 1s.9 1 2 1 2 .45 2 1-.9 1-2 1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    profit: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="12" width="3.5" height="7" rx="1" fill="#8b5cf6"/><rect x="10.25" y="8" width="3.5" height="11" rx="1" fill="#22c55e"/><rect x="15.5" y="5" width="3.5" height="14" rx="1" fill="#f59e0b"/></svg>`,
  };
  return icons[name] || icons.sale;
}

function orderKpiCard(item) {
  const valueClass = item.valueType === "money" ? "order-kpi-value is-money" : "order-kpi-value";
  return `<article class="order-kpi-card tone-${item.tone}">
    <div class="order-kpi-icon" aria-hidden="true">${orderKpiMainIcon(item.icon)}</div>
    <div class="order-kpi-body">
      <span class="order-kpi-label">${item.label}</span>
      <strong class="${valueClass}">${item.value}</strong>
      <small class="order-kpi-hint">${item.hint}</small>
    </div>
  </article>`;
}

function generateOrderCode() {
  return `DH${Date.now().toString().slice(-7)}`.toUpperCase();
}

function getTodayOrderMetrics() {
  const today = new Date().toISOString().slice(0, 10);
  const grouped = getGroupedOrders().filter((g) => new Date(g.date).toISOString().slice(0, 10) === today);
  const saleOrders = grouped.filter((g) => g.type === "sale");
  const purchaseOrders = grouped.filter((g) => g.type === "purchase");
  return {
    saleCount: saleOrders.length,
    purchaseCount: purchaseOrders.length,
    revenue: saleOrders.reduce((sum, g) => sum + Number(g.totalRevenue || 0), 0),
    profit: saleOrders.reduce((sum, g) => sum + Number(g.totalProfit || 0), 0),
  };
}

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function getCurrentQuarter() {
  return Math.ceil((new Date().getMonth() + 1) / 3);
}

function toWeekInputValue(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function matchesScopedPeriod(dateStr, refs) {
  const scope = refs.scope?.value || "all";
  if (scope === "all") return true;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;

  if (scope === "day") {
    const day = refs.day?.value || getTodayDateString();
    return d.toISOString().slice(0, 10) === day;
  }
  if (scope === "week") {
    const week = refs.week?.value || toWeekInputValue(new Date());
    return toWeekInputValue(d) === week;
  }
  if (scope === "month") {
    const month = refs.month?.value || getCurrentMonthString();
    return d.toISOString().slice(0, 7) === month;
  }
  if (scope === "quarter") {
    const year = Number(refs.year?.value) || new Date().getFullYear();
    const quarter = Number(refs.quarter?.value) || getCurrentQuarter();
    const itemQuarter = Math.ceil((d.getMonth() + 1) / 3);
    return d.getFullYear() === year && itemQuarter === quarter;
  }
  return true;
}

function resetScopedPeriodDefaults(scope, refs) {
  const today = new Date();
  if (refs.day) refs.day.value = getTodayDateString();
  if (refs.week) refs.week.value = toWeekInputValue(today);
  if (refs.month) refs.month.value = getCurrentMonthString();
  if (refs.year) refs.year.value = String(today.getFullYear());
  if (refs.quarter) refs.quarter.value = String(getCurrentQuarter());
  if (scope === "all") {
    if (refs.day) refs.day.value = "";
    if (refs.week) refs.week.value = "";
    if (refs.month) refs.month.value = "";
  }
}

function updateScopedPeriodUI(scopeEl, refs) {
  const scope = scopeEl?.value || "all";
  if (refs.day) refs.day.hidden = scope !== "day";
  if (refs.week) refs.week.hidden = scope !== "week";
  if (refs.month) refs.month.hidden = scope !== "month";
  if (refs.year) refs.year.hidden = scope !== "quarter";
  if (refs.quarter) refs.quarter.hidden = scope !== "quarter";
}

function getOrderHistoryPeriodRefs() {
  return {
    scope: el.orderHistoryScope,
    day: el.orderHistoryDayFilter,
    week: el.orderHistoryWeekFilter,
    month: el.orderHistoryMonthFilter,
    year: el.orderHistoryYearFilter,
    quarter: el.orderHistoryQuarterFilter,
  };
}

function getInventoryPeriodRefs() {
  return {
    scope: el.inventoryPeriodScope,
    day: el.inventoryPeriodDayFilter,
    week: el.inventoryPeriodWeekFilter,
    month: el.inventoryPeriodMonthFilter,
    year: el.inventoryPeriodYearFilter,
    quarter: el.inventoryPeriodQuarterFilter,
  };
}

function resetOrderHistoryPeriodDefaults(scope) {
  resetScopedPeriodDefaults(scope, getOrderHistoryPeriodRefs());
}

function resetOrderHistoryPeriodFilters() {
  resetOrderHistoryPeriodDefaults("all");
  updateOrderHistoryPeriodUI();
}

function updateOrderHistoryPeriodUI() {
  updateScopedPeriodUI(el.orderHistoryScope, getOrderHistoryPeriodRefs());
}

function orderMatchesHistoryPeriod(dateStr) {
  return matchesScopedPeriod(dateStr, getOrderHistoryPeriodRefs());
}

function onOrderHistoryScopeChange() {
  const scope = el.orderHistoryScope?.value || "all";
  resetOrderHistoryPeriodDefaults(scope);
  updateOrderHistoryPeriodUI();
  onOrderListFilterChange();
}

function getFilteredGroupedOrders() {
  const q = orderListState.search.trim().toLowerCase();
  return getGroupedOrders().filter((g) => {
    const statusMatch = orderListState.status ? (g.status || "draft") === orderListState.status : true;
    const typeMatch = orderListState.type ? g.type === orderListState.type : true;
    const searchMatch = q
      ? g.orderCode.toLowerCase().includes(q) || g.customerName.toLowerCase().includes(q)
      : true;
    return statusMatch && typeMatch && searchMatch && orderMatchesHistoryPeriod(g.date);
  });
}

function onOrderListFilterChange() {
  orderListState.search = el.orderHistorySearch?.value || "";
  orderListState.status = el.orderHistoryStatusFilter?.value || "";
  orderListState.type = el.orderHistoryTypeFilter?.value || "";
  orderListState.page = 1;
  renderOrderTable();
}

function orderCodeKey(code) {
  return (code || "").trim().toUpperCase();
}

function getOrderPageItems() {
  const filtered = getFilteredGroupedOrders();
  const start = (orderListState.page - 1) * orderListState.pageSize;
  return filtered.slice(start, start + orderListState.pageSize);
}

function openOrderBulkMenu() {
  el.orderBulkMenu?.classList.add("is-open");
  el.orderBulkMenuBtn?.setAttribute("aria-expanded", "true");
}

function closeOrderBulkMenu() {
  el.orderBulkMenu?.classList.remove("is-open");
  el.orderBulkMenuBtn?.setAttribute("aria-expanded", "false");
}

function toggleOrderBulkMenu() {
  if (el.orderBulkMenu?.classList.contains("is-open")) closeOrderBulkMenu();
  else openOrderBulkMenu();
}

function onDocumentClickCloseOrderBulkMenu(e) {
  if (e.target.closest("#orderHistoryPanel .bulk-actions-wrap")) return;
  closeOrderBulkMenu();
}

function onOrderTableChange(e) {
  if (e.target.dataset.action !== "select-order") return;
  const code = e.target.dataset.id;
  if (!code) return;
  const key = orderCodeKey(code);
  if (e.target.checked) orderListState.selectedIds.add(key);
  else orderListState.selectedIds.delete(key);
  updateOrderSelectAllState();
}

function onOrderSelectAllChange(e) {
  getOrderPageItems().forEach((g) => {
    const key = orderCodeKey(g.orderCode);
    if (e.target.checked) orderListState.selectedIds.add(key);
    else orderListState.selectedIds.delete(key);
  });
  renderOrderTable();
}

function onOrderBulkAction(e) {
  const action = e.target.dataset.bulk;
  if (!action) return;
  e.stopPropagation();
  closeOrderBulkMenu();

  const selectedCodes = [...orderListState.selectedIds];
  if (!selectedCodes.length) {
    alert("Vui lòng chọn ít nhất một đơn hàng.");
    return;
  }

  if (action === "export-selected") {
    const groups = getFilteredGroupedOrders().filter((g) =>
      orderListState.selectedIds.has(orderCodeKey(g.orderCode))
    );
    exportOrdersToExcel(groups, "don-hang-da-chon");
    return;
  }

  if (action === "complete-selected") {
    completeOrdersBulk(selectedCodes);
    return;
  }

  if (action === "delete-selected") {
    deleteOrdersBulk(selectedCodes);
  }
}

function updateOrderSelectAllState() {
  if (!el.orderSelectAll) return;
  const pageItems = getOrderPageItems();
  const pageKeys = pageItems.map((g) => orderCodeKey(g.orderCode));
  const selectedOnPage = pageKeys.filter((key) => orderListState.selectedIds.has(key));
  el.orderSelectAll.checked = pageKeys.length > 0 && selectedOnPage.length === pageKeys.length;
  el.orderSelectAll.indeterminate =
    selectedOnPage.length > 0 && selectedOnPage.length < pageKeys.length;
}

function deleteOrdersBulk(codes) {
  const keys = new Set(codes.map(orderCodeKey));
  if (!keys.size) return;
  if (!confirm(`Bạn chắc chắn muốn xóa ${keys.size} đơn đã chọn?`)) return;
  keys.forEach((key) => revertOrdersByCode(key));
  state.orders = state.orders.filter((o) => !keys.has(orderCodeKey(o.orderCode)));
  keys.forEach((key) => orderListState.selectedIds.delete(key));
  saveState();
  renderAll();
}

function completeOrdersBulk(codes) {
  const keys = [...new Set(codes.map(orderCodeKey))];
  const eligible = keys.filter((key) => {
    const lines = getOrdersByCode(key);
    if (!lines.length) return false;
    const status = lines[0].status || "draft";
    return status !== "done" && status !== "cancelled";
  });
  if (!eligible.length) {
    alert("Không có đơn nào có thể chuyển sang Hoàn thành (đã hoàn thành hoặc đã hủy).");
    return;
  }
  if (!confirm(`Chuyển ${eligible.length} đơn đã chọn sang trạng thái Hoàn thành?`)) return;
  for (const key of eligible) {
    const lines = getOrdersByCode(key);
    for (const o of lines) {
      if ((o.status || "draft") !== "draft") continue;
      if (!o.batchAllocations?.length) {
        if (o.type === "sale") {
          o.batchAllocations = fifoAllocateForProduct(state.batches, o.productId, o.quantity);
        } else {
          alert(`Đơn ${o.orderCode}: đơn nhập cần gắn lô trước khi hoàn thành.`);
          return;
        }
      }
      const err =
        o.type === "sale"
          ? validateBatchAllocations(o.productId, o.batchAllocations)
          : validatePurchaseBatchItem(purchaseItemFromOrderLine(o), "done");
      if (err) {
        alert(`Đơn ${o.orderCode}: ${err}`);
        return;
      }
      try {
        if (o.type === "sale") applySaleBatchForLine(o);
        else applyPurchaseBatchForLine(o, purchaseItemFromOrderLine(o));
        updateOrderLineFinancials(o);
      } catch (e) {
        alert(e.message);
        return;
      }
      o.status = "done";
    }
  }
  saveState();
  renderAll();
}

function onOrderPageSizeChange() {
  orderListState.pageSize = Number(el.orderPageSize?.value || 10);
  orderListState.page = 1;
  renderOrderTable();
}

function changeOrderPage(delta) {
  orderListState.page += delta;
  renderOrderTable();
}

function exportOrdersToExcel(orders, filenamePrefix = "lich-su-don-hang") {
  if (!orders.length) {
    alert("Không có đơn hàng để xuất.");
    return;
  }
  if (typeof XLSX === "undefined") {
    alert("Thư viện Excel chưa tải xong. Vui lòng thử lại sau vài giây.");
    return;
  }
  const firstLineByCode = new Map();
  state.orders.forEach((o) => {
    const key = (o.orderCode || "").toUpperCase();
    if (!firstLineByCode.has(key)) firstLineByCode.set(key, o);
  });
  const rows = orders.map((g) => {
    const line = firstLineByCode.get((g.orderCode || "").toUpperCase());
    return {
      "Mã đơn": g.orderCode,
      Ngày: formatDate(g.date),
      Loại: g.type === "sale" ? "Đơn bán" : "Đơn nhập",
      "Đối tác": g.customerName,
      "Đơn vị vận chuyển": getShippingCarrierLabel(line?.shippingCarrier),
      "Mã ĐVVC": normalizeShippingCarrierValue(line?.shippingCarrier),
      "Phí vận chuyển": Number(line?.shippingFee || g.shippingFee || 0),
      "Số SP": g.lineCount,
      "Giá vốn": Number(g.totalCost || 0),
      "Doanh thu": Number(g.totalRevenue || 0),
      "Lợi nhuận": Number(g.totalProfit || 0),
      "Trạng thái": statusChipLabel(g.status),
    };
  });
  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Orders");
  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${filenamePrefix}-${date}.xlsx`);
}

function statusChipLabel(status) {
  const map = {
    draft: "Mới",
    shipping: "Đang giao",
    done: "Hoàn thành",
    cancelled: "Đã hủy",
  };
  return map[status] || map.draft;
}

function renderOrderTable() {
  const filtered = getFilteredGroupedOrders();
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / orderListState.pageSize));
  if (orderListState.page > totalPages) orderListState.page = totalPages;
  const start = (orderListState.page - 1) * orderListState.pageSize;
  const pageItems = filtered.slice(start, start + orderListState.pageSize);

  el.orderTable.innerHTML = pageItems.length
    ? pageItems
        .map((g) => {
          const key = orderCodeKey(g.orderCode);
          const checked = orderListState.selectedIds.has(key) ? "checked" : "";
          return `<tr>
        <td class="col-check">
          <input type="checkbox" data-action="select-order" data-id="${escapeHtml(g.orderCode)}" ${checked} />
        </td>
        <td>${escapeHtml(g.orderCode)}</td>
        <td>${formatDate(g.date)}</td>
        <td>${g.type === "sale" ? "Đơn bán" : "Đơn nhập"}</td>
        <td>${escapeHtml(g.customerName)}</td>
        <td>${g.lineCount}</td>
        <td>${money(g.totalCost)}</td>
        <td>${money(g.totalRevenue)}</td>
        <td>${money(g.totalProfit)}</td>
        <td>${statusChip(g.status)}</td>
        <td>${orderGroupActionButtons(g.orderCode, g.status)}</td>
      </tr>`;
        })
        .join("")
    : `<tr><td colspan="11">Không có đơn hàng phù hợp</td></tr>`;

  updateOrderSelectAllState();

  if (el.orderPaginationInfo) {
    const end = total ? Math.min(start + pageItems.length, total) : 0;
    el.orderPaginationInfo.textContent = total
      ? `Hiển thị ${start + 1} đến ${end} của ${total} đơn`
      : "Hiển thị 0 đến 0 của 0 đơn";
  }
  if (el.orderPageIndicator) {
    el.orderPageIndicator.textContent = `${orderListState.page} / ${totalPages}`;
  }
  if (el.orderPrevPage) el.orderPrevPage.disabled = orderListState.page <= 1;
  if (el.orderNextPage) el.orderNextPage.disabled = orderListState.page >= totalPages;
}

function renderOrderBuilder() {
  renderOrderBatchPanel();
  syncOrderItemUnitCostField();

  el.orderItemsTable.innerHTML = orderBuilder.items.length
    ? orderBuilder.items
        .map((item, idx) => {
          const stock = getStock(item.productId);
          const low = isLowStock(stock);
          const lotSummary = formatBatchAllocationsSummary(item.batchAllocations);
          const costCell = `<span class="order-cost-readonly" title="Giá vốn theo lô">${money(item.unitCost)}</span>`;
          return `<tr>
      <td>
        <div class="order-line-product">
          <span class="order-thumb" aria-hidden="true">📦</span>
          <span>${escapeHtml(item.productName)}</span>
        </div>
      </td>
      <td>${escapeHtml(item.productCode || "-")}</td>
      <td class="order-line-lots" title="${escapeHtml(lotSummary)}">${escapeHtml(lotSummary)}</td>
      <td><span class="${low ? "text-warn" : ""}">${stock}</span></td>
      <td class="order-line-editable">${orderLineInput("quantity", idx, item.quantity, { min: 1, step: 1 })}</td>
      <td class="order-line-editable">${costCell}</td>
      <td class="order-line-editable">${orderLineInput("unitPrice", idx, item.unitPrice, { min: 0, step: 1000 })}</td>
      <td class="order-line-editable">${orderLineInput("discountPct", idx, item.discountPct, { min: 0, max: 100, step: 1 })}</td>
      <td class="order-line-amount">${money(item.amount)}</td>
      <td>${money(item.profit)}</td>
      <td><button type="button" class="btn-inline delete icon-action" data-action="remove-order-item" data-index="${idx}">🗑</button></td>
    </tr>`;
        })
        .join("")
    : `<tr><td colspan="11">Chưa có sản phẩm trong đơn</td></tr>`;

  const totals = orderBuilder.items.length ? calcOrderBuilderTotals() : emptyOrderBuilderTotals();
  if (el.orderItemsTableFoot) {
    el.orderItemsTableFoot.innerHTML = orderBuilder.items.length
      ? `<tr class="order-total-row">
      <td colspan="3"><strong>TỔNG CỘNG</strong></td>
      <td><strong>${totals.totalQty}</strong></td>
      <td><strong>${money(totals.totalCost)}</strong></td>
      <td colspan="2"></td>
      <td><strong>${money(totals.subtotal - totals.discountAmount)}</strong></td>
      <td><strong>${money(totals.totalProfit)}</strong></td>
      <td></td>
    </tr>`
      : "";
  }

  el.orderSummaryCards.innerHTML = [
    orderSummaryRow("Tạm tính", money(totals.subtotal)),
    orderSummaryRow("Chiết khấu", money(totals.discountAmount)),
    orderSummaryRow("Phí vận chuyển", money(totals.shippingFee)),
    orderSummaryRow("Doanh thu", money(totals.totalRevenue)),
    orderSummaryRow("Giá vốn", money(totals.totalCost)),
    orderSummaryRow("Lợi nhuận dự kiến", money(totals.totalProfit), true),
  ].join("");
}

function orderSummaryRow(label, value, highlight = false) {
  return `<div class="order-summary-row${highlight ? " highlight" : ""}"><span>${label}</span><strong>${value}</strong></div>`;
}

function emptyOrderBuilderTotals() {
  return {
    subtotal: 0,
    discountAmount: 0,
    shippingFee: 0,
    totalRevenue: 0,
    totalCost: 0,
    totalProfit: 0,
    totalQty: 0,
    lineCount: 0,
  };
}

function getOrderFormType() {
  return new FormData(el.orderForm).get("type")?.toString() || "sale";
}

function getOrderItemFormQty() {
  return Math.max(1, Number(el.orderItemForm?.querySelector('[name="quantity"]')?.value || 1));
}

/** Mặc định SL lấy = số lượng dòng sản phẩm; bỏ qua nếu user đã sửa SL lô (nhiều dòng). */
function syncSaleAllocQtyFromProductForm(force = false) {
  if (getOrderFormType() !== "sale") return;
  const qty = getOrderItemFormQty();
  if (!orderBuilder.saleAllocations.length) return;
  if (orderBuilder.saleAllocations.length !== 1) return;
  if (force || !orderBuilder.saleAllocQtyTouched) {
    orderBuilder.saleAllocations[0].quantity = qty;
  }
}

function resetOrderBuilderBatchDraft() {
  orderBuilder.purchaseBatchMode = "new";
  orderBuilder.existingBatchId = "";
  orderBuilder.lotCode = "";
  orderBuilder.receivedAt = el.orderDate?.value || new Date().toISOString().slice(0, 10);
  orderBuilder.expiryDate = "";
  orderBuilder.warehouse = "main";
  orderBuilder.saleAllocations = [{ batchId: "", quantity: 0, unitCost: 0 }];
  orderBuilder.saleAllocQtyTouched = false;
}

function renderOrderBatchPanel() {
  if (!el.orderBatchPanel) return;
  const productId = el.orderProductId?.value || "";
  const type = getOrderFormType();
  const qty = getOrderItemFormQty();

  if (!productId) {
    el.orderBatchPanel.innerHTML = `<p class="order-batch-hint">Chọn sản phẩm để phân bổ lô.</p>`;
    return;
  }

  if (type === "purchase") {
    const batches = getBatchesByProduct(productId);
    const existingOptions = batches
      .map(
        (b) =>
          `<option value="${escapeHtml(b.id)}" ${orderBuilder.existingBatchId === b.id ? "selected" : ""}>${escapeHtml(b.lotCode)} (còn ${b.qtyRemaining})</option>`
      )
      .join("");
    el.orderBatchPanel.innerHTML = `
      <div class="order-batch-block">
        <span class="order-batch-label">Quản lý lô (nhập hàng)</span>
        <div class="order-batch-mode">
          <label><input type="radio" name="purchaseBatchMode" value="new" ${orderBuilder.purchaseBatchMode !== "existing" ? "checked" : ""} /> Tạo lô mới</label>
          <label><input type="radio" name="purchaseBatchMode" value="existing" ${orderBuilder.purchaseBatchMode === "existing" ? "checked" : ""} /> Cộng vào lô có sẵn</label>
        </div>
        <div class="order-batch-purchase-new" ${orderBuilder.purchaseBatchMode === "existing" ? "hidden" : ""}>
          <label class="field-label"><span>Mã lô <b>*</b></span>
            <input type="text" id="orderLotCode" value="${escapeHtml(orderBuilder.lotCode || generateLotCode(productId))}" placeholder="VD: LO-20260529-01" />
          </label>
          <label class="field-label"><span>Ngày nhập</span>
            <input type="date" id="orderLotDate" value="${escapeHtml((orderBuilder.receivedAt || "").slice(0, 10) || new Date().toISOString().slice(0, 10))}" />
          </label>
          <label class="field-label"><span>Hạn sử dụng</span>
            <input type="date" id="orderLotExpiry" value="${escapeHtml((orderBuilder.expiryDate || "").slice(0, 10))}" />
          </label>
          <label class="field-label"><span>Kho</span>
            <select id="orderLotWarehouse">
              <option value="main" ${orderBuilder.warehouse !== "secondary" ? "selected" : ""}>Kho chính</option>
              <option value="secondary" ${orderBuilder.warehouse === "secondary" ? "selected" : ""}>Kho phụ</option>
            </select>
          </label>
        </div>
        <div class="order-batch-purchase-existing" ${orderBuilder.purchaseBatchMode !== "existing" ? "hidden" : ""}>
          <label class="field-label"><span>Chọn lô</span>
            <select id="orderExistingBatch">${existingOptions || '<option value="">Chưa có lô</option>'}</select>
          </label>
        </div>
      </div>`;
    return;
  }

  const batches = getBatchesByProduct(productId, { onlyAvailable: true });
  if (!orderBuilder.saleAllocations.length) {
    orderBuilder.saleAllocations = [{ batchId: batches[0]?.id || "", quantity: qty, unitCost: batches[0]?.unitCost || 0 }];
  } else {
    syncSaleAllocQtyFromProductForm(false);
  }
  const rows = orderBuilder.saleAllocations
    .map((row, idx) => {
      const options = batches
        .map(
          (b) =>
            `<option value="${escapeHtml(b.id)}" ${row.batchId === b.id ? "selected" : ""}>${escapeHtml(b.lotCode)} (còn ${b.qtyRemaining})</option>`
        )
        .join("");
      return `<tr data-sale-alloc-idx="${idx}">
        <td><select class="sale-alloc-batch" data-idx="${idx}">${options || '<option value="">Hết lô</option>'}</select></td>
        <td class="sale-alloc-stock" data-idx="${idx}">${row.batchId ? getAvailableBatchQty(row.batchId) : 0}</td>
        <td class="sale-alloc-cost" data-idx="${idx}">${row.batchId ? money(getBatchById(row.batchId)?.unitCost || 0) : "—"}</td>
        <td><input type="number" class="sale-alloc-qty" data-idx="${idx}" min="0" value="${Number(row.quantity || 0)}" /></td>
        <td><button type="button" class="btn-inline delete" data-action="remove-sale-alloc" data-idx="${idx}" ${orderBuilder.saleAllocations.length <= 1 ? "disabled" : ""}>×</button></td>
      </tr>`;
    })
    .join("");
  const allocTotal = orderBuilder.saleAllocations.reduce((s, a) => s + Number(a.quantity || 0), 0);
  const weighted = calcWeightedUnitCost(
    orderBuilder.saleAllocations.filter((a) => a.batchId && a.quantity > 0)
  );
  el.orderBatchPanel.innerHTML = `
    <div class="order-batch-block">
      <span class="order-batch-label">Phân bổ lô (bán) — cần ${qty} SP, đã phân bổ ${allocTotal} · ${getStockAllocationPolicy() === "fefo" ? "FEFO" : "FIFO"}</span>
      <div class="order-batch-table-wrap">
        <table class="order-batch-table">
          <thead><tr><th>Lô</th><th>Tồn</th><th>Giá vốn</th><th>SL lấy</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <button type="button" class="btn-muted btn-sm" data-action="add-sale-alloc">+ Thêm lô</button>
      <p class="order-batch-hint">Giá vốn dòng (bình quân): <strong>${money(weighted)}</strong></p>
    </div>`;
  syncOrderItemUnitCostField();
}

function syncSaleAllocationsFromDom() {
  if (!el.orderBatchPanel) return;
  orderBuilder.saleAllocations = [...el.orderBatchPanel.querySelectorAll("tbody tr")].map((tr) => {
    const idx = Number(tr.dataset.saleAllocIdx);
    const batchId = tr.querySelector(".sale-alloc-batch")?.value || "";
    const batch = getBatchById(batchId);
    return {
      batchId,
      quantity: Number(tr.querySelector(".sale-alloc-qty")?.value || 0),
      unitCost: batch?.unitCost || 0,
    };
  });
}

function syncPurchaseBatchFromDom() {
  const mode = el.orderBatchPanel?.querySelector('input[name="purchaseBatchMode"]:checked')?.value || "new";
  orderBuilder.purchaseBatchMode = mode;
  orderBuilder.lotCode = el.orderBatchPanel?.querySelector("#orderLotCode")?.value?.trim() || "";
  orderBuilder.receivedAt = el.orderBatchPanel?.querySelector("#orderLotDate")?.value || "";
  orderBuilder.expiryDate = el.orderBatchPanel?.querySelector("#orderLotExpiry")?.value || "";
  orderBuilder.warehouse = el.orderBatchPanel?.querySelector("#orderLotWarehouse")?.value || "main";
  orderBuilder.existingBatchId = el.orderBatchPanel?.querySelector("#orderExistingBatch")?.value || "";
}

function onOrderBatchPanelClick(e) {
  const action = e.target.dataset.action;
  if (action === "add-sale-alloc") {
    syncSaleAllocationsFromDom();
    orderBuilder.saleAllocQtyTouched = true;
    orderBuilder.saleAllocations.push({ batchId: "", quantity: 0, unitCost: 0 });
    renderOrderBatchPanel();
    return;
  }
  if (action === "remove-sale-alloc") {
    const idx = Number(e.target.dataset.idx);
    syncSaleAllocationsFromDom();
    orderBuilder.saleAllocations.splice(idx, 1);
    if (!orderBuilder.saleAllocations.length) {
      orderBuilder.saleAllocations = [{ batchId: "", quantity: 0, unitCost: 0 }];
    }
    if (orderBuilder.saleAllocations.length === 1) {
      orderBuilder.saleAllocQtyTouched = false;
      syncSaleAllocQtyFromProductForm(true);
    }
    renderOrderBatchPanel();
  }
}

function onOrderBatchPanelChange(e) {
  if (e.target.name === "purchaseBatchMode") {
    orderBuilder.purchaseBatchMode = e.target.value;
    renderOrderBatchPanel();
    return;
  }
  if (e.target.id === "orderExistingBatch") {
    orderBuilder.existingBatchId = e.target.value;
    renderOrderBatchPanel();
    return;
  }
  if (e.target.classList.contains("sale-alloc-batch") || e.target.classList.contains("sale-alloc-qty")) {
    syncSaleAllocationsFromDom();
    const idx = Number(e.target.dataset.idx);
    if (e.target.classList.contains("sale-alloc-qty")) {
      orderBuilder.saleAllocQtyTouched = true;
    }
    if (e.target.classList.contains("sale-alloc-batch")) {
      const batch = getBatchById(e.target.value);
      if (batch) orderBuilder.saleAllocations[idx].unitCost = batch.unitCost;
    }
    renderOrderBatchPanel();
  }
}

function bindOrderBatchPanel() {
  el.orderBatchPanel?.addEventListener("click", onOrderBatchPanelClick);
  el.orderBatchPanel?.addEventListener("change", onOrderBatchPanelChange);
  el.orderTypeSelect?.addEventListener("change", () => {
    resetOrderBuilderBatchDraft();
    renderOrderBatchPanel();
  });
}

function onAddOrderItem(e) {
  e.preventDefault();
  const form = new FormData(el.orderItemForm);
  const productId = form.get("productId")?.toString() || el.orderProductId?.value || "";
  if (!productId) {
    alert("Vui lòng tìm và chọn sản phẩm.");
    el.orderProductSearch?.focus();
    return;
  }
  const quantity = Number(form.get("quantity") || 0);
  let unitCost = Number(form.get("unitCost") || 0);
  const unitPrice = Number(form.get("unitPrice") || 0);
  const discountPct = Number(form.get("discountPct") || 0);
  const product = state.products.find((p) => p.id === productId);
  if (!product || quantity <= 0) return;
  const type = getOrderFormType();
  const orderStatus = new FormData(el.orderForm).get("status")?.toString() || "draft";
  const isDraft = orderStatus === "draft";

  syncPurchaseBatchFromDom();
  syncSaleAllocationsFromDom();

  let batchAllocations = [];
  let purchaseBatchMode = "new";
  let existingBatchId = "";
  let lotCode = "";
  let receivedAt = "";

  if (type === "sale") {
    batchAllocations = orderBuilder.saleAllocations
      .filter((a) => a.batchId && a.quantity > 0)
      .map((a) => ({
        batchId: a.batchId,
        quantity: Number(a.quantity),
        unitCost: Number(a.unitCost || getBatchById(a.batchId)?.unitCost || 0),
      }));
    const allocQty = batchAllocations.reduce((s, a) => s + a.quantity, 0);
    if (!isDraft) {
      if (allocQty !== quantity) {
        alert(`Tổng SL lô (${allocQty}) phải bằng SL dòng (${quantity}).`);
        return;
      }
      const err = validateBatchAllocations(productId, batchAllocations);
      if (err) {
        alert(err);
        return;
      }
    }
    unitCost = calcWeightedUnitCost(batchAllocations) || unitCost;
    if (!isDraft && getStock(productId) < quantity) {
      alert("Tồn kho không đủ để thêm dòng đơn.");
      return;
    }
  } else {
    purchaseBatchMode = orderBuilder.purchaseBatchMode;
    existingBatchId = orderBuilder.existingBatchId;
    lotCode = orderBuilder.lotCode || generateLotCode(productId);
    receivedAt = orderBuilder.receivedAt || el.orderDate?.value || new Date().toISOString().slice(0, 10);
    const expiryDate = orderBuilder.expiryDate || "";
    const warehouse = orderBuilder.warehouse || "main";
    if (purchaseBatchMode === "existing" && existingBatchId) {
      const batch = getBatchById(existingBatchId);
      unitCost = batch?.unitCost || unitCost;
    }
    const draftItem = {
      purchaseBatchMode,
      existingBatchId,
      lotCode,
      receivedAt,
      expiryDate,
      warehouse,
      unitCost,
    };
    if (!isDraft) {
      const err = validatePurchaseBatchItem(draftItem, orderStatus);
      if (err) {
        alert(err);
        return;
      }
    }
  }

  const item = {
    productId,
    productName: product.name,
    productCode: product.code || "",
    unit: product.unit || "",
    quantity,
    unitCost,
    unitPrice,
    discountPct,
    batchAllocations,
    purchaseBatchMode,
    existingBatchId,
    lotCode,
    receivedAt,
    expiryDate: type === "purchase" ? orderBuilder.expiryDate || "" : "",
    warehouse: type === "purchase" ? orderBuilder.warehouse || "main" : "main",
  };
  recalcOrderLineItem(item);
  orderBuilder.items.push(item);
  el.orderItemForm.reset();
  clearOrderProductSelection();
  resetOrderBuilderBatchDraft();
  const qtyInput = el.orderItemForm?.querySelector('[name="quantity"]');
  if (qtyInput) qtyInput.value = "1";
  const unitCostInput = el.orderItemForm?.querySelector('[name="unitCost"]');
  if (unitCostInput) {
    unitCostInput.value = "0";
    unitCostInput.readOnly = true;
    unitCostInput.classList.add("input-readonly");
  }
  renderOrderBuilder();
}

function orderLineInput(field, index, value, options = {}) {
  const { min, max, step = 1 } = options;
  const minAttr = min !== undefined ? ` min="${min}"` : "";
  const maxAttr = max !== undefined ? ` max="${max}"` : "";
  const stepAttr = ` step="${step}"`;
  const displayValue = Number(value) || 0;
  return `<input
    type="number"
    class="order-line-input"
    data-action="edit-order-item"
    data-field="${field}"
    data-index="${index}"
    value="${displayValue}"${minAttr}${maxAttr}${stepAttr}
  />`;
}

function recalcOrderLineItem(item) {
  const quantity = Math.max(0, Number(item.quantity) || 0);
  const unitCost = Math.max(0, Number(item.unitCost) || 0);
  const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
  const discountPct = Math.max(0, Math.min(100, Number(item.discountPct) || 0));
  item.quantity = quantity;
  item.unitCost = unitCost;
  item.unitPrice = unitPrice;
  item.discountPct = discountPct;
  const gross = quantity * unitPrice;
  item.discountAmount = (gross * discountPct) / 100;
  item.amount = gross - item.discountAmount;
  item.profit = item.amount - quantity * unitCost;
}

function onOrderItemTableChange(e) {
  const input = e.target.closest("[data-action='edit-order-item']");
  if (!input) return;
  const idx = Number(input.dataset.index);
  const field = input.dataset.field;
  const item = orderBuilder.items[idx];
  if (!Number.isInteger(idx) || !item || !field) return;

  const raw = Number(input.value);
  if (!Number.isFinite(raw)) {
    input.value = String(item[field] ?? 0);
    return;
  }

  if (field === "quantity") {
    const qty = Math.max(1, Math.floor(raw));
    const type = new FormData(el.orderForm).get("type")?.toString() || "sale";
    if (type === "sale" && getStock(item.productId) < qty) {
      alert("Tồn kho không đủ.");
      input.value = String(item.quantity);
      return;
    }
    item.quantity = qty;
  } else if (field === "unitCost") {
    item.unitCost = Math.max(0, raw);
  } else if (field === "unitPrice") {
    item.unitPrice = Math.max(0, raw);
  } else if (field === "discountPct") {
    item.discountPct = Math.max(0, Math.min(100, raw));
  }

  recalcOrderLineItem(item);
  renderOrderBuilder();
}

function onOrderItemAction(e) {
  if (e.target.dataset.action !== "remove-order-item") return;
  const idx = Number(e.target.dataset.index);
  if (!Number.isInteger(idx)) return;
  orderBuilder.items.splice(idx, 1);
  renderOrderBuilder();
}

function purchaseItemFromOrderLine(item) {
  if (item.purchaseBatchMode) {
    return {
      purchaseBatchMode: item.purchaseBatchMode,
      existingBatchId: item.existingBatchId || "",
      lotCode: item.lotCode || "",
      receivedAt: item.receivedAt || item.date || new Date().toISOString(),
      unitCost: item.unitCost,
    };
  }
  const alloc = item.batchAllocations?.[0];
  if (alloc?.batchId) {
    return {
      purchaseBatchMode: "existing",
      existingBatchId: alloc.batchId,
      lotCode: getBatchById(alloc.batchId)?.lotCode || "",
      receivedAt: item.receivedAt || item.date || new Date().toISOString(),
      unitCost: alloc.unitCost ?? item.unitCost,
    };
  }
  return {
    purchaseBatchMode: "new",
    existingBatchId: "",
    lotCode: item.lotCode || generateLotCode(item.productId),
    receivedAt: item.receivedAt || item.date || new Date().toISOString(),
    unitCost: item.unitCost,
  };
}

function onSaveOrder(asDraft = false) {
  if (!orderBuilder.items.length) {
    alert("Vui lòng thêm ít nhất 1 sản phẩm vào đơn.");
    return;
  }
  const form = new FormData(el.orderForm);
  const type = form.get("type")?.toString() || "sale";
  const customerId = form.get("customerId")?.toString() || "";
  const date = form.get("orderDate")?.toString() || new Date().toISOString().slice(0, 10);
  const status = asDraft ? "draft" : form.get("status")?.toString() || "draft";
  const paymentMethod = form.get("paymentMethod")?.toString() || "cash";
  const createdBy = form.get("createdBy")?.toString().trim() || "Admin";
  const shippingFee = Number(form.get("shippingFee") || 0);
  const shippingCarrier = normalizeShippingCarrierValue(form.get("shippingCarrier"));
  const note = el.orderNote.value?.trim() || "";
  const orderCode = generateOrderCode();
  const applyBatches = status !== "draft" && status !== "cancelled";

  for (const item of orderBuilder.items) {
    if (applyBatches) {
      if (type === "sale") {
        const err = validateBatchAllocations(item.productId, item.batchAllocations || []);
        if (err) {
          alert(err);
          return;
        }
        const allocQty = (item.batchAllocations || []).reduce((s, a) => s + a.quantity, 0);
        if (allocQty !== item.quantity) {
          alert(`Dòng ${item.productName}: tổng SL lô phải bằng ${item.quantity}.`);
          return;
        }
      } else {
        const err = validatePurchaseBatchItem(item, status);
        if (err) {
          alert(err);
          return;
        }
      }
    }
  }

  const newOrders = [];
  for (const item of orderBuilder.items) {
    const order = {
      id: uid(),
      orderCode,
      date: new Date(date).toISOString(),
      type,
      status,
      paymentMethod,
      warehouse: "main",
      createdBy,
      shippingCarrier,
      productId: item.productId,
      customerId,
      quantity: item.quantity,
      unitCost: item.unitCost,
      unitPrice: item.unitPrice,
      discountPct: item.discountPct,
      discountAmount: item.discountAmount,
      amount: item.amount,
      profit: item.profit,
      shippingFee,
      note,
      batchAllocations: (item.batchAllocations || []).map((a) => ({ ...a })),
    };
    if (applyBatches) {
      try {
        if (type === "sale") applySaleBatchForLine(order);
        else applyPurchaseBatchForLine(order, item);
      } catch (err) {
        newOrders.forEach((o) => revertOrderLineBatchEffects(o));
        alert(err.message || "Lỗi cập nhật lô.");
        return;
      }
      updateOrderLineFinancials(order);
    }
    newOrders.push(order);
  }
  newOrders.forEach((order) => state.orders.unshift(order));

  saveState();
  resetOrderBuilder(false);
  renderAll();
}

function resetOrderBuilder(askConfirm = true) {
  if (askConfirm && orderBuilder.items.length) {
    const ok = confirm("Bạn chắc chắn muốn làm mới đơn đang tạo?");
    if (!ok) return;
  }
  orderBuilder.items = [];
  resetOrderBuilderBatchDraft();
  el.orderItemForm.reset();
  el.orderForm.reset();
  el.orderDate.value = new Date().toISOString().slice(0, 10);
  if (el.orderShippingFee) el.orderShippingFee.value = "0";
  renderOrderShippingCarrierSelect("");
  if (el.orderCreatedBy) el.orderCreatedBy.value = "Admin";
  el.orderNote.value = "";
  clearOrderProductSelection();
  clearOrderCustomerSelection();
  const unitCostInput = el.orderItemForm?.querySelector('[name="unitCost"]');
  if (unitCostInput) unitCostInput.readOnly = false;
  renderOrderBuilder();
}

function calcOrderBuilderTotals() {
  const base = orderBuilder.items.reduce(
    (acc, item) => {
      const gross = item.quantity * item.unitPrice;
      const discount = (gross * item.discountPct) / 100;
      acc.subtotal += gross;
      acc.discountAmount += discount;
      acc.totalCost += item.quantity * item.unitCost;
      acc.totalQty += item.quantity;
      acc.lineCount += 1;
      return acc;
    },
    { subtotal: 0, discountAmount: 0, totalCost: 0, totalQty: 0, lineCount: 0 }
  );
  const shippingFee = Number(el.orderShippingFee?.value || 0);
  const totalRevenue = base.subtotal - base.discountAmount + shippingFee;
  const totalProfit = totalRevenue - base.totalCost;
  return { ...base, shippingFee, totalRevenue, totalProfit };
}

function onProductAction(e) {
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  if (!action || !id) return;
  if (action === "delete") deleteProduct(id);
  if (action === "edit") editProduct(id);
}

function onCustomerAction(e) {
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  if (!action || !id) return;
  if (action === "delete") deleteCustomer(id);
  if (action === "edit") editCustomer(id);
}

function onOrderAction(e) {
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  const entity = e.target.dataset.entity;
  if (!action || !id) return;
  if (entity === "order-group") {
    if (action === "delete") deleteOrderGroup(id);
    if (action === "edit") editOrderByGroup(id);
    if (action === "complete") completeOrderGroup(id);
    return;
  }
  if (action === "delete") deleteOrder(id);
  if (action === "edit") editOrder(id);
}

function editProduct(id) {
  const product = state.products.find((p) => p.id === id);
  if (!product) return;
  editState.entity = "product";
  editState.id = id;
  el.modalTitle.textContent = "Chỉnh sửa sản phẩm";
  el.modalForm.innerHTML = `
    ${fieldReadonly("Mã sản phẩm", product.code || "-")}
    ${fieldText("name", "Tên sản phẩm", product.name, true)}
    ${fieldSelect("category", "Loại", [
      { value: "scrunchie", label: "Scrunchie" },
      { value: "móc khóa", label: "Móc khóa" },
      { value: "khác", label: "Khác" },
    ], product.category || "khác")}
    ${fieldSelect("unit", "Đơn vị", [
      { value: "cái", label: "Cái" },
      { value: "con", label: "Con" },
      { value: "hộp", label: "Hộp" },
      { value: "gói", label: "Gói" },
    ], product.unit || "cái")}
    ${fieldNumber("price", "Giá bán mặc định", product.price, 0)}
    ${fieldReadonly("Giá vốn theo lô", (() => {
      const s = getProductBatchCostSummary(product.id);
      if (s.display === "—") return "—";
      return s.hasMultipleCosts ? `${s.display} (bình quân ${money(Math.round(s.weightedAvg))}, ${s.batchCount} lô)` : s.display;
    })())}
    ${fieldImageUpload(product.image)}
    ${modalActions()}
  `;
  _pendingProductImage = null;
  openModal();
  setupModalImageUpload();
}

function deleteProduct(id) {
  const product = state.products.find((p) => p.id === id);
  if (!product) return;
  const linkedOrders = state.orders.filter((o) => o.productId === id).length;
  const warning = linkedOrders
    ? `Sản phẩm này đang có ${linkedOrders} đơn liên quan. Xóa sẽ xóa luôn các đơn này.`
    : "Bạn chắc chắn muốn xóa sản phẩm này?";
  if (!confirm(warning)) return;

  state.products = state.products.filter((p) => p.id !== id);
  state.orders = state.orders.filter((o) => o.productId !== id);
  saveState();
  renderAll();
}

function editCustomer(id) {
  const customer = state.customers.find((c) => c.id === id);
  if (!customer) return;
  editState.entity = "customer";
  editState.id = id;
  el.modalTitle.textContent = "Chỉnh sửa khách hàng";
  el.modalForm.innerHTML = `
    ${fieldReadonly("Mã KH", customer.code || "-")}
    ${fieldReadonly("Loại đối tượng", getRecordTypeLabel(customer.recordType))}
    ${fieldText("name", "Tên khách hàng", customer.name, true)}
    ${fieldSelect("source", "Nguồn", sourceOptions(), customer.source || "khac")}
    ${fieldText("phone", "Số điện thoại", customer.phone, true)}
    ${fieldText("address", "Địa chỉ", customer.address)}
    ${fieldText("email", "Email", customer.email || "")}
    ${fieldText("note", "Ghi chú", customer.note)}
    ${modalActions()}
  `;
  openModal();
}

function deleteCustomer(id) {
  const customer = state.customers.find((c) => c.id === id);
  if (!customer) return;
  const linkedOrders = state.orders.filter((o) => o.customerId === id).length;
  const warning = linkedOrders
    ? `Khách hàng này đang có ${linkedOrders} đơn liên quan. Xóa sẽ bỏ liên kết khách hàng trong các đơn đó.`
    : "Bạn chắc chắn muốn xóa khách hàng này?";
  if (!confirm(warning)) return;

  state.customers = state.customers.filter((c) => c.id !== id);
  state.orders.forEach((o) => {
    if (o.customerId === id) o.customerId = "";
  });
  saveState();
  renderAll();
}

function deleteOrder(id) {
  const order = state.orders.find((o) => o.id === id);
  if (!order) return;
  if (!confirm("Bạn chắc chắn muốn xóa đơn hàng này?")) return;
  revertOrderLineBatchEffects(order);
  state.orders = state.orders.filter((o) => o.id !== id);
  saveState();
  renderAll();
}

function deleteOrderGroup(orderCode) {
  const count = state.orders.filter((o) => (o.orderCode || "").toUpperCase() === orderCode.toUpperCase()).length;
  if (!count) return;
  if (!confirm(`Bạn chắc chắn muốn xóa toàn bộ đơn ${orderCode} (${count} sản phẩm)?`)) return;
  revertOrdersByCode(orderCode);
  state.orders = state.orders.filter((o) => (o.orderCode || "").toUpperCase() !== orderCode.toUpperCase());
  saveState();
  renderAll();
}

function getOrdersByCode(orderCode) {
  const key = (orderCode || "").toUpperCase();
  return state.orders.filter((o) => (o.orderCode || "").toUpperCase() === key);
}

function editOrderByGroup(orderCode) {
  const lines = getOrdersByCode(orderCode);
  if (!lines.length) return;
  editState.entity = "order-group";
  editState.id = lines[0].id;
  editState.orderCode = orderCode;
  el.modalTitle.textContent = "Chỉnh sửa đơn hàng";
  el.modalForm.className = "modal-form modal-form-order";
  el.modalForm.innerHTML = buildOrderEditFormHtml(lines[0], lines);
  openModal(true);
}

function editOrder(id) {
  const order = state.orders.find((o) => o.id === id);
  if (!order) return;
  editState.entity = "order";
  editState.id = id;
  editState.orderCode = order.orderCode || "";
  el.modalTitle.textContent = "Chỉnh sửa đơn hàng";
  el.modalForm.className = "modal-form modal-form-order";
  el.modalForm.innerHTML = buildOrderEditFormHtml(order, [order]);
  openModal(true);
}

function buildOrderEditFormHtml(order, lines) {
  const singleLine = lines.length === 1;
  const line = lines[0];
  const sharedFields = `
    <div class="modal-form-grid">
      ${fieldReadonly("Mã đơn", order.orderCode || "-")}
      ${fieldDate("orderDate", "Ngày tạo", order.date, true)}
      ${fieldSelect(
        "type",
        "Loại đơn",
        [
          { value: "sale", label: "Đơn bán" },
          { value: "purchase", label: "Đơn nhập" },
        ],
        order.type
      )}
      ${fieldSelect(
        "status",
        "Trạng thái",
        [
          { value: "draft", label: "Mới" },
          { value: "shipping", label: "Đang giao" },
          { value: "done", label: "Hoàn thành" },
          { value: "cancelled", label: "Đã hủy" },
        ],
        order.status || "draft"
      )}
      ${fieldSelect(
        "paymentMethod",
        "Thanh toán",
        [
          { value: "cash", label: "Tiền mặt" },
          { value: "bank", label: "Chuyển khoản" },
        ],
        order.paymentMethod || "cash"
      )}
      ${fieldSelect(
        "customerId",
        "Khách lẻ / Khách hàng / NCC",
        [{ value: "", label: "Khách lẻ / Nhà cung cấp" }].concat(
          state.customers.map((c) => ({
            value: c.id,
            label: `${c.name} - ${getRecordTypeLabel(c.recordType)}`,
          }))
        ),
        order.customerId || "",
        false
      )}
      ${fieldText("createdBy", "Người tạo", order.createdBy || "Admin")}
      ${fieldSelect(
        "shippingCarrier",
        "Đơn vị vận chuyển",
        [{ value: "", label: "Chọn đơn vị" }].concat(shippingCarrierOptions()),
        normalizeShippingCarrierValue(order.shippingCarrier),
        false
      )}
      ${fieldNumber("shippingFee", "Phí vận chuyển", order.shippingFee || 0, 0)}
      ${fieldText("note", "Ghi chú đơn hàng", order.note || "")}
    </div>`;

  if (!singleLine) {
    return `${sharedFields}
      ${buildOrderLinesEditTableHtml(lines, order.type)}
      ${modalActions("field-full")}`;
  }

  return `${sharedFields}
    <h4 class="modal-section-title field-full">Chi tiết sản phẩm</h4>
    <div class="modal-form-grid">
      ${fieldSelect(
        "productId",
        "Sản phẩm",
        state.products.map((p) => ({ value: p.id, label: `${p.name} (Tồn: ${getStock(p.id)})` })),
        line.productId
      )}
      ${fieldNumber("quantity", "Số lượng", line.quantity, 1)}
      ${fieldNumber("unitCost", "Giá vốn", line.unitCost || 0, 0)}
      ${fieldNumber("unitPrice", "Giá bán", line.unitPrice, 0)}
      ${fieldNumber("discountPct", "Chiết khấu %", line.discountPct || 0, 0, 100)}
    </div>
    ${modalActions("field-full")}`;
}

function buildOrderLinesEditTableHtml(lines, orderType) {
  const rows = lines.map((line) => buildOrderLineEditRow(line, orderType)).join("");
  return `<div class="modal-order-lines field-full">
    <h4 class="modal-section-title">Sản phẩm trong đơn (${lines.length} dòng)</h4>
    <div class="table-wrap modal-order-lines-wrap">
      <table class="modal-order-lines-table">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>SL</th>
            <th>Giá vốn</th>
            <th>Giá bán</th>
            <th>CK %</th>
            <th>Thành tiền</th>
            <th>Lợi nhuận</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>${buildOrderLinesEditFoot(lines)}</tfoot>
      </table>
    </div>
  </div>`;
}

function buildOrderLineEditRow(line, orderType) {
  const productOptions = state.products
    .map(
      (p) =>
        `<option value="${escapeHtml(p.id)}" ${p.id === line.productId ? "selected" : ""}>${escapeHtml(p.name)}</option>`
    )
    .join("");
  const stockTag =
    orderType === "sale"
      ? `<span class="modal-line-stock-tag">Tồn: ${getStockExcludingOrderLines(line.productId, [line.id])}</span>`
      : "";

  return `<tr>
    <td class="modal-line-product-cell">
      <div class="modal-line-product-row">
        <select name="line_${line.id}_productId" class="modal-line-input modal-line-select" required>${productOptions}</select>
        ${stockTag}
      </div>
    </td>
    <td><input type="number" class="modal-line-input" name="line_${line.id}_quantity" min="1" step="1" value="${line.quantity}" required /></td>
    <td><input type="number" class="modal-line-input" name="line_${line.id}_unitCost" min="0" step="1000" value="${line.unitCost || 0}" /></td>
    <td><input type="number" class="modal-line-input" name="line_${line.id}_unitPrice" min="0" step="1000" value="${line.unitPrice || 0}" /></td>
    <td><input type="number" class="modal-line-input" name="line_${line.id}_discountPct" min="0" max="100" step="1" value="${line.discountPct || 0}" /></td>
    <td class="modal-line-amount">${money(line.amount)}</td>
    <td class="modal-line-profit">${money(line.profit)}</td>
  </tr>`;
}

function buildOrderLinesEditFoot(lines) {
  const totals = lines.reduce(
    (acc, line) => {
      const qty = Number(line.quantity) || 0;
      acc.qty += qty;
      acc.cost += qty * (Number(line.unitCost) || 0);
      acc.amount += Number(line.amount) || 0;
      acc.profit += Number(line.profit) || 0;
      return acc;
    },
    { qty: 0, cost: 0, amount: 0, profit: 0 }
  );
  return `<tr class="modal-order-lines-total">
    <td><strong>Tổng</strong></td>
    <td><strong>${totals.qty}</strong></td>
    <td><strong>${money(totals.cost)}</strong></td>
    <td colspan="2"></td>
    <td><strong>${money(totals.amount)}</strong></td>
    <td><strong>${money(totals.profit)}</strong></td>
  </tr>`;
}

function parseOrderEditLines(form, lines) {
  return lines.map((line) => ({
    id: line.id,
    productId: form.get(`line_${line.id}_productId`)?.toString() || line.productId,
    quantity: Number(form.get(`line_${line.id}_quantity`) || 0),
    unitCost: Number(form.get(`line_${line.id}_unitCost`) || 0),
    unitPrice: Number(form.get(`line_${line.id}_unitPrice`) || 0),
    discountPct: Number(form.get(`line_${line.id}_discountPct`) || 0),
  }));
}

function completeOrderGroup(orderCode) {
  const lines = getOrdersByCode(orderCode);
  if (!lines.length) return;
  const status = lines[0].status || "draft";
  if (status === "done") {
    alert("Đơn đã ở trạng thái Hoàn thành.");
    return;
  }
  if (status === "cancelled") {
    alert("Không thể hoàn thành đơn đã hủy.");
    return;
  }
  if (!confirm(`Chuyển đơn ${orderCode} sang trạng thái Hoàn thành?`)) return;
  lines.forEach((o) => {
    o.status = "done";
  });
  saveState();
  renderAll();
}

function onSubmitModalForm(e) {
  e.preventDefault();
  if (!editState.entity || !editState.id) return;
  const form = new FormData(el.modalForm);
  if (editState.entity === "product") return submitEditProduct(form);
  if (editState.entity === "customer") return submitEditCustomer(form);
  if (editState.entity === "order-group") return submitEditOrderGroup(form);
  if (editState.entity === "order") return submitEditOrder(form);
}

function submitEditProduct(form) {
  const product = state.products.find((p) => p.id === editState.id);
  if (!product) return;
  const name = form.get("name")?.toString().trim() || "";
  const category = form.get("category")?.toString().trim() || "";
  const unit = form.get("unit")?.toString().trim() || "";
  const price = Number(form.get("price") || 0);
  if (!name || !category || !unit || !Number.isFinite(price) || price < 0) {
    alert("Dữ liệu sản phẩm không hợp lệ.");
    return;
  }
  product.name = name;
  product.category = category;
  product.unit = unit;
  product.price = price;
  if (_pendingProductImage !== null) product.image = _pendingProductImage;
  _pendingProductImage = null;
  saveState();
  renderAll();
  closeModal();
}

function submitEditCustomer(form) {
  const customer = state.customers.find((c) => c.id === editState.id);
  if (!customer) return;
  const name = form.get("name")?.toString().trim() || "";
  const source = form.get("source")?.toString() || "khac";
  const phone = form.get("phone")?.toString().trim() || "";
  const address = form.get("address")?.toString().trim() || "";
  const email = form.get("email")?.toString().trim() || "";
  const note = form.get("note")?.toString().trim() || "";
  if (!name || !phone) {
    alert("Tên và số điện thoại là bắt buộc.");
    return;
  }
  customer.name = name;
  customer.source = source;
  customer.phone = phone;
  customer.address = address;
  customer.email = email;
  customer.note = note;
  saveState();
  renderAll();
  closeModal();
}

function parseOrderEditForm(form) {
  const date = form.get("orderDate")?.toString() || new Date().toISOString().slice(0, 10);
  return {
    type: form.get("type")?.toString() || "sale",
    status: form.get("status")?.toString() || "draft",
    paymentMethod: form.get("paymentMethod")?.toString() || "cash",
    customerId: form.get("customerId")?.toString() || "",
    createdBy: form.get("createdBy")?.toString().trim() || "Admin",
    shippingCarrier: normalizeShippingCarrierValue(form.get("shippingCarrier")),
    shippingFee: Number(form.get("shippingFee") || 0),
    note: form.get("note")?.toString().trim() || "",
    date: new Date(date).toISOString(),
    productId: form.get("productId")?.toString() || "",
    quantity: Number(form.get("quantity") || 0),
    unitCost: Number(form.get("unitCost") || 0),
    unitPrice: Number(form.get("unitPrice") || 0),
    discountPct: Number(form.get("discountPct") || 0),
  };
}

function validateOrderEditForm(data, lines, excludeOrderId = "", lineEdits = null) {
  if (!["sale", "purchase"].includes(data.type)) {
    alert("Loại đơn không hợp lệ.");
    return false;
  }
  if (!["draft", "shipping", "done", "cancelled"].includes(data.status)) {
    alert("Trạng thái không hợp lệ.");
    return false;
  }
  if (data.shippingFee < 0) {
    alert("Phí vận chuyển không hợp lệ.");
    return false;
  }

  const edits = lineEdits || (lines.length === 1 ? [parseOrderEditFormAsLine(data)] : null);
  if (!edits?.length) return true;

  for (const edit of edits) {
    if (!state.products.some((p) => p.id === edit.productId)) {
      alert("Sản phẩm không tồn tại.");
      return false;
    }
    if (!Number.isFinite(edit.quantity) || edit.quantity <= 0) {
      alert("Số lượng không hợp lệ.");
      return false;
    }
    if (!Number.isFinite(edit.unitPrice) || edit.unitPrice < 0 || edit.unitCost < 0) {
      alert("Giá không hợp lệ.");
      return false;
    }
    if (edit.discountPct < 0 || edit.discountPct > 100) {
      alert("Chiết khấu % không hợp lệ.");
      return false;
    }
  }

  if (data.type === "sale") {
    const orderIds = lines.map((l) => l.id);
    const demandByProduct = new Map();
    edits.forEach((edit) => {
      demandByProduct.set(edit.productId, (demandByProduct.get(edit.productId) || 0) + edit.quantity);
    });
    for (const [productId, totalQty] of demandByProduct) {
      const available = getStockExcludingOrderLines(productId, orderIds);
      if (available < totalQty) {
        alert(`Tồn kho không đủ cho "${getProductName(productId)}".`);
        return false;
      }
    }
  }
  return true;
}

function parseOrderEditFormAsLine(data) {
  return {
    productId: data.productId,
    quantity: data.quantity,
    unitCost: data.unitCost,
    unitPrice: data.unitPrice,
    discountPct: data.discountPct,
  };
}

function applySharedOrderFields(order, data) {
  order.type = data.type;
  order.status = data.status;
  order.paymentMethod = data.paymentMethod;
  order.customerId = data.customerId;
  order.createdBy = data.createdBy;
  order.shippingCarrier = data.shippingCarrier;
  order.shippingFee = data.shippingFee;
  order.note = data.note;
  order.date = data.date;
}

function updateOrderLineFinancials(order) {
  const quantity = Math.max(0, Number(order.quantity) || 0);
  const unitCost = Math.max(0, Number(order.unitCost) || 0);
  const unitPrice = Math.max(0, Number(order.unitPrice) || 0);
  const discountPct = Math.max(0, Math.min(100, Number(order.discountPct) || 0));
  order.quantity = quantity;
  order.unitCost = unitCost;
  order.unitPrice = unitPrice;
  order.discountPct = discountPct;
  const gross = quantity * unitPrice;
  order.discountAmount = (gross * discountPct) / 100;
  order.amount = gross - order.discountAmount;
  order.profit = order.amount - quantity * unitCost;
}

function submitEditOrderGroup(form) {
  const lines = getOrdersByCode(editState.orderCode);
  if (!lines.length) return;
  const data = parseOrderEditForm(form);
  const lineEdits = lines.length === 1 ? null : parseOrderEditLines(form, lines);
  if (!validateOrderEditForm(data, lines, lines[0].id, lineEdits)) return;

  revertOrdersByCode(editState.orderCode);

  for (const order of lines) {
    applySharedOrderFields(order, data);
    const edit =
      lines.length === 1
        ? {
            productId: data.productId,
            quantity: data.quantity,
            unitCost: data.unitCost,
            unitPrice: data.unitPrice,
            discountPct: data.discountPct,
          }
        : lineEdits?.find((item) => item.id === order.id);
    if (!edit) continue;
    const productChanged = order.productId !== edit.productId;
    order.productId = edit.productId;
    order.quantity = edit.quantity;
    order.unitPrice = edit.unitPrice;
    order.discountPct = edit.discountPct;
    if (productChanged) order.batchAllocations = [];
    if (data.status !== "draft" && data.status !== "cancelled") {
      if (order.type === "sale") {
        if (!order.batchAllocations?.length) {
          order.batchAllocations = fifoAllocateForProduct(state.batches, order.productId, order.quantity);
        }
        const err = validateBatchAllocations(order.productId, order.batchAllocations);
        if (err) {
          alert(err);
          return;
        }
        const allocQty = order.batchAllocations.reduce((s, a) => s + a.quantity, 0);
        if (allocQty !== order.quantity) {
          alert(`Dòng ${getProductName(order.productId)}: SL lô (${allocQty}) phải khớp SL (${order.quantity}).`);
          return;
        }
        try {
          applySaleBatchForLine(order);
        } catch (e) {
          alert(e.message);
          return;
        }
      } else {
        order.unitCost = edit.unitCost;
        try {
          applyPurchaseBatchForLine(order, purchaseItemFromOrderLine(order));
        } catch (e) {
          alert(e.message);
          return;
        }
      }
    } else {
      order.unitCost = edit.unitCost;
    }
    updateOrderLineFinancials(order);
  }

  saveState();
  renderAll();
  closeModal();
}

function submitEditOrder(form) {
  const order = state.orders.find((o) => o.id === editState.id);
  if (!order) return;
  const data = parseOrderEditForm(form);
  if (!validateOrderEditForm(data, [order], order.id)) return;

  revertOrderLineBatchEffects(order);

  applySharedOrderFields(order, data);
  const productChanged = order.productId !== data.productId;
  order.productId = data.productId;
  order.quantity = data.quantity;
  order.unitPrice = data.unitPrice;
  order.discountPct = data.discountPct;
  if (productChanged) order.batchAllocations = [];

  if (data.status !== "draft" && data.status !== "cancelled") {
    if (order.type === "sale") {
      if (!order.batchAllocations?.length) {
        order.batchAllocations = fifoAllocateForProduct(state.batches, order.productId, order.quantity);
      }
      const err = validateBatchAllocations(order.productId, order.batchAllocations);
      if (err) {
        alert(err);
        return;
      }
      try {
        applySaleBatchForLine(order);
      } catch (e) {
        alert(e.message);
        return;
      }
    } else {
      order.unitCost = data.unitCost;
      try {
        applyPurchaseBatchForLine(order, purchaseItemFromOrderLine(order));
      } catch (e) {
        alert(e.message);
        return;
      }
    }
  } else {
    order.unitCost = data.unitCost;
  }
  updateOrderLineFinancials(order);

  const siblings = getOrdersByCode(order.orderCode);
  if (siblings.length > 1) {
    siblings.forEach((o) => {
      if (o.id === order.id) return;
      applySharedOrderFields(o, data);
    });
  }

  saveState();
  renderAll();
  closeModal();
}

function bindOrderProductCombobox() {
  if (!el.orderProductSearch || !el.orderProductList) return;

  el.orderProductSearch.addEventListener("input", () => {
    renderOrderProductList(el.orderProductSearch.value);
  });
  el.orderProductSearch.addEventListener("focus", () => {
    renderOrderProductList(el.orderProductSearch.value);
  });
  el.orderProductList.addEventListener("click", (e) => {
    const item = e.target.closest("[data-product-id]");
    if (!item) return;
    selectOrderProduct(item.dataset.productId);
  });
  el.orderProductClear?.addEventListener("click", () => {
    clearOrderProductSelection();
    el.orderProductSearch.focus();
  });
  document.addEventListener("click", (e) => {
    if (!document.getElementById("orderProductCombobox")?.contains(e.target)) {
      closeOrderProductList();
    }
  });
  el.orderProductSearch.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOrderProductList();
  });
}

function normalizeComboboxQuery(query, selectedItem, getDisplayLabel) {
  if (!selectedItem || !getDisplayLabel) return query;
  const needle = query.trim().toLowerCase();
  if (!needle) return query;
  const label = getDisplayLabel(selectedItem).trim().toLowerCase();
  if (needle === label) return "";
  return query;
}

function getOrderProductSearchMatches(query = "") {
  const selectedId = el.orderProductId?.value;
  const selected = selectedId ? state.products.find((p) => p.id === selectedId) : null;
  const effectiveQuery = normalizeComboboxQuery(query, selected, (p) => `${p.name} · ${p.code || "—"}`);
  const needle = effectiveQuery.trim().toLowerCase();
  const list = !needle
    ? state.products
    : state.products.filter((p) => {
        const name = (p.name || "").toLowerCase();
        const code = (p.code || "").toLowerCase();
        return name.includes(needle) || code.includes(needle);
      });
  return list.slice(0, 25);
}

function renderOrderProductList(query = "") {
  if (!el.orderProductList) return;
  const matches = getOrderProductSearchMatches(query);
  el.orderProductList.innerHTML = matches.length
    ? matches
        .map(
          (p) => `<li role="option" data-product-id="${p.id}">
        <strong>${escapeHtml(p.name)}</strong>
        <small>${escapeHtml(p.code || "—")} · Tồn: ${getStock(p.id)} · ${money(Number(p.price || 0))}</small>
      </li>`
        )
        .join("")
    : `<li class="combobox-empty">Không tìm thấy sản phẩm phù hợp</li>`;
  el.orderProductList.hidden = false;
}

function closeOrderProductList() {
  if (el.orderProductList) el.orderProductList.hidden = true;
}

function selectOrderProduct(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;
  if (el.orderProductId) el.orderProductId.value = product.id;
  if (el.orderProductSearch) {
    el.orderProductSearch.value = `${product.name} · ${product.code || "—"}`;
  }
  if (el.orderProductClear) el.orderProductClear.hidden = false;
  applyOrderProductSelection(product);
  closeOrderProductList();
}

function clearOrderProductSelection() {
  if (el.orderProductId) el.orderProductId.value = "";
  if (el.orderProductSearch) el.orderProductSearch.value = "";
  if (el.orderProductClear) el.orderProductClear.hidden = true;
  closeOrderProductList();
}

function applyOrderProductSelection(product) {
  if (!product) return;
  const qty = getOrderItemFormQty();
  const batches = getBatchesByProduct(product.id, { onlyAvailable: true });
  orderBuilder.saleAllocQtyTouched = false;
  orderBuilder.saleAllocations = [
    { batchId: batches[0]?.id || "", quantity: qty, unitCost: batches[0]?.unitCost || 0 },
  ];
  orderBuilder.lotCode = generateLotCode(product.id);
  const unitPriceInput = el.orderItemForm?.querySelector('[name="unitPrice"]');
  const unitInput = el.orderItemForm?.querySelector('[name="unit"]');
  syncOrderItemUnitCostField();
  if (unitPriceInput) unitPriceInput.value = String(Number(product.price || 0));
  if (unitInput) unitInput.value = product.unit || "";
  renderOrderBatchPanel();
}

function bindOrderCustomerCombobox() {
  if (!el.orderCustomerSearch || !el.orderCustomerList) return;

  el.orderCustomerSearch.addEventListener("input", () => {
    renderOrderCustomerList(el.orderCustomerSearch.value);
  });
  el.orderCustomerSearch.addEventListener("focus", () => {
    renderOrderCustomerList(el.orderCustomerSearch.value);
  });
  el.orderCustomerList.addEventListener("click", (e) => {
    const item = e.target.closest("[data-customer-id]");
    if (!item) return;
    selectOrderCustomer(item.dataset.customerId);
  });
  el.orderCustomerClear?.addEventListener("click", () => {
    clearOrderCustomerSelection();
    el.orderCustomerSearch.focus();
  });
  document.addEventListener("click", (e) => {
    if (!document.getElementById("orderCustomerCombobox")?.contains(e.target)) {
      closeOrderCustomerList();
    }
  });
  el.orderCustomerSearch.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOrderCustomerList();
  });
}

function getOrderCustomerSearchMatches(query = "") {
  const selectedId = el.orderCustomerId?.value;
  const selected = selectedId ? state.customers.find((c) => c.id === selectedId) : null;
  const effectiveQuery = normalizeComboboxQuery(query, selected, (c) => `${c.name} · ${getRecordTypeLabel(c.recordType)}`);
  const needle = effectiveQuery.trim().toLowerCase();
  const retailOption = { id: "", name: "Khách lẻ / Khách hàng", recordType: "customer", phone: "", code: "" };
  const filtered = !needle
    ? state.customers
    : state.customers.filter((c) => {
        const name = (c.name || "").toLowerCase();
        const phone = (c.phone || "").toLowerCase();
        const code = (c.code || "").toLowerCase();
        const typeLabel = getRecordTypeLabel(c.recordType).toLowerCase();
        return (
          name.includes(needle) ||
          phone.includes(needle) ||
          code.includes(needle) ||
          typeLabel.includes(needle)
        );
      });
  const list = [retailOption, ...filtered];
  return list.slice(0, 25);
}

function renderOrderCustomerList(query = "") {
  if (!el.orderCustomerList) return;
  const matches = getOrderCustomerSearchMatches(query);
  el.orderCustomerList.innerHTML = matches.length
    ? matches
        .map((c) => {
          if (!c.id) {
            return `<li role="option" data-customer-id="">
        <strong>${escapeHtml(c.name)}</strong>
        <small>Không gắn khách cụ thể trong danh bạ</small>
      </li>`;
          }
          return `<li role="option" data-customer-id="${escapeHtml(c.id)}">
        <strong>${escapeHtml(c.name)}</strong>
        <small>${escapeHtml(getRecordTypeLabel(c.recordType))} · ${escapeHtml(c.phone || "—")} · ${escapeHtml(c.code || "—")}</small>
      </li>`;
        })
        .join("")
    : `<li class="combobox-empty">Không tìm thấy đối tác phù hợp</li>`;
  el.orderCustomerList.hidden = false;
}

function closeOrderCustomerList() {
  if (el.orderCustomerList) el.orderCustomerList.hidden = true;
}

function selectOrderCustomer(customerId) {
  if (!customerId) {
    clearOrderCustomerSelection();
    if (el.orderCustomerSearch) el.orderCustomerSearch.value = "Khách lẻ / Khách hàng";
    if (el.orderCustomerClear) el.orderCustomerClear.hidden = false;
    closeOrderCustomerList();
    return;
  }
  const customer = state.customers.find((c) => c.id === customerId);
  if (!customer) return;
  if (el.orderCustomerId) el.orderCustomerId.value = customer.id;
  if (el.orderCustomerSearch) {
    el.orderCustomerSearch.value = `${customer.name} · ${getRecordTypeLabel(customer.recordType)}`;
  }
  if (el.orderCustomerClear) el.orderCustomerClear.hidden = false;
  closeOrderCustomerList();
}

function clearOrderCustomerSelection() {
  if (el.orderCustomerId) el.orderCustomerId.value = "";
  if (el.orderCustomerSearch) el.orderCustomerSearch.value = "";
  if (el.orderCustomerClear) el.orderCustomerClear.hidden = true;
  closeOrderCustomerList();
}

function getStock(productId) {
  if (!productId) return 0;
  const fromBatches = state.batches
    .filter((b) => b.productId === productId)
    .reduce((sum, b) => sum + Math.max(0, Number(b.qtyRemaining || 0)), 0);
  if (state.batches.length) return fromBatches;
  const product = state.products.find((p) => p.id === productId);
  const opening = Number(product?.openingStock || 0);
  return state.orders.reduce((stock, o) => {
    if (o.productId !== productId) return stock;
    return o.type === "purchase" ? stock + o.quantity : stock - o.quantity;
  }, opening);
}

function getFilteredOrdersByMonth() {
  const month = getHeaderSelectedMonth();
  if (!month) return state.orders;
  return state.orders.filter((o) => {
    const date = new Date(o.date);
    if (Number.isNaN(date.getTime())) return false;
    return date.toISOString().slice(0, 7) === month;
  });
}

function getOrdersByMonth(month) {
  if (!month) return [...state.orders];
  return state.orders.filter((o) => {
    const date = new Date(o.date);
    if (Number.isNaN(date.getTime())) return false;
    return date.toISOString().slice(0, 7) === month;
  });
}

function getMetricsForMonth(month) {
  const grouped = getGroupedOrders().filter((g) => {
    const d = new Date(g.date);
    if (Number.isNaN(d.getTime())) return false;
    if (!month) return true;
    return d.toISOString().slice(0, 7) === month;
  });
  const saleGroups = grouped.filter((g) => g.type === "sale");
  const sales = saleGroups.reduce((sum, g) => sum + Number(g.totalRevenue || 0), 0);
  const net = saleGroups.reduce((sum, g) => sum + Number(g.totalProfit || 0), 0);
  const totalStock = state.products.reduce((sum, p) => sum + getStock(p.id), 0);

  // Chi phí nhập = tổng (giá vốn × số lượng nhập) của tất cả lô hàng nhận trong kỳ.
  // Dùng batch thay vì đơn nhập để bao gồm hàng import trực tiếp vào kho.
  const purchases = state.batches
    .filter((b) => batchInMonth(b, month))
    .reduce(
      (sum, b) =>
        sum +
        Math.max(0, Number(b.unitCost || 0)) *
          Math.max(0, Number(b.qtyInitial || 0)),
      0
    );

  return { sales, purchases, net, totalStock };
}

function getPreviousMonth(monthStr) {
  if (!monthStr) return getCurrentMonthString();
  const [year, month] = monthStr.split("-").map(Number);
  const d = new Date(year, month - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function pct(current, previous) {
  if (!previous) return current ? 100 : 0;
  return ((current - previous) / Math.abs(previous)) * 100;
}

function getStockExcludingOrder(productId, orderId) {
  return getStockExcludingOrderLines(productId, [orderId]);
}

function getStockExcludingOrderLines(productId, excludeOrderIds = []) {
  if (state.batches.length) {
    const batches = state.batches.filter((b) => b.productId === productId);
    return batches.reduce(
      (sum, b) => sum + getAvailableBatchQty(b.id, excludeOrderIds),
      0
    );
  }
  const product = state.products.find((p) => p.id === productId);
  const opening = Number(product?.openingStock || 0);
  const exclude = new Set(excludeOrderIds);
  return state.orders.reduce((stock, o) => {
    if (exclude.has(o.id) || o.productId !== productId) return stock;
    return o.type === "purchase" ? stock + o.quantity : stock - o.quantity;
  }, opening);
}

function importFromFile() {
  const file = el.importFile.files?.[0];
  if (!file) {
    alert("Vui lòng chọn file trước.");
    return;
  }

  const reader = new FileReader();
  reader.onload = (evt) => {
    const data = evt.target?.result;
    const workbook = XLSX.read(data, { type: "array" });
    const sheetNames = workbook.SheetNames;

    if (importModalMode === "customers") {
      const stats = { added: 0, codeReassigned: 0 };
      const customerSheets = sheetNames.filter((name) => name.toLowerCase().includes("customer"));
      if (customerSheets.length) {
        customerSheets.forEach((name) => {
          const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { defval: "" });
          mergeImportCustomerStats(stats, importCustomers(rows));
        });
      } else if (sheetNames.length === 1) {
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetNames[0]], { defval: "" });
        mergeImportCustomerStats(stats, importCustomers(rows));
      }
      if (!stats.added) {
        alert("Không tìm thấy dữ liệu khách hàng hợp lệ. Vui lòng dùng sheet Customers.");
        return;
      }
      saveState();
      renderAll();
      alert(buildImportCustomerMessage(stats));
      closeImportModal();
      return;
    }

    if (importModalMode === "batches") {
      const sheet = workbook.Sheets[sheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      const added = importBatches(rows);
      if (!added) {
        alert("Không import được lô nào. Kiểm tra mã lô, mã SP và số lượng.");
        return;
      }
      saveState();
      renderAll();
      alert(`Đã import ${added} lô.`);
      closeImportModal();
      return;
    }

    if (importModalMode === "products") {
      const stats = { added: 0, codeReassigned: 0 };
      const productSheets = sheetNames.filter((name) => name.toLowerCase().includes("product"));
      if (productSheets.length) {
        productSheets.forEach((name) => {
          const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { defval: "" });
          mergeImportProductStats(stats, importProducts(rows));
        });
      } else if (sheetNames.length === 1) {
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetNames[0]], { defval: "" });
        mergeImportProductStats(stats, importProducts(rows));
      }

      if (!stats.added) {
        alert("Không tìm thấy dữ liệu sản phẩm hợp lệ. Vui lòng dùng sheet Products hoặc file 1 sheet.");
        return;
      }

      saveState();
      renderAll();
      alert(buildImportProductMessage(stats));
      closeImportModal();
      return;
    }

    let importStats = { added: 0, codeReassigned: 0 };
    for (const name of sheetNames) {
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { defval: "" });
      if (name.toLowerCase().includes("product")) mergeImportProductStats(importStats, importProducts(rows));
      if (name.toLowerCase().includes("customer")) importCustomers(rows);
      if (name.toLowerCase().includes("order")) importOrders(rows);
    }

    saveState();
    renderAll();
    const productMsg =
      importStats.added > 0 ? `\n${buildImportProductMessage(importStats)}` : "";
    alert(`Import thành công.${productMsg}`);
    closeImportModal();
  };
  reader.readAsArrayBuffer(file);
}

function mergeImportProductStats(target, source) {
  target.added += source.added;
  target.codeReassigned += source.codeReassigned;
}

function buildImportProductMessage(stats) {
  let msg = `Đã import ${stats.added} sản phẩm.`;
  if (stats.codeReassigned > 0) {
    msg += `\n${stats.codeReassigned} dòng có mã trùng đã được tự sinh mã mới (SP-xxxxxxxx).`;
  }
  return msg;
}

function importProducts(rows) {
  const usedCodesInBatch = new Set();
  const stats = { added: 0, codeReassigned: 0 };

  rows.forEach((r) => {
    const name = value(r, ["name", "ten", "product", "ten san pham"]);
    if (!name) return;

    const importedCode = normalizeCode(
      value(r, ["code", "ma san pham", "ma sp", "sku", "product code", "ma hang"])
    );
    const code = allocateProductCode(importedCode, usedCodesInBatch);
    if (importedCode && importedCode !== code) stats.codeReassigned += 1;

    state.products.push({
      id: uid(),
      code,
      name,
      category: value(r, ["category", "loai"]) || "khác",
      unit: value(r, ["unit", "donvi", "don vi"]) || "cái",
      price: Number(value(r, ["price", "gia", "don gia", "gia ban"])) || 0,
      openingStock: Number(value(r, ["stock", "ton kho", "so luong ton"])) || 0,
    });
    const imported = state.products[state.products.length - 1];
    const batchCost = Number(value(r, ["unitcost", "gia von", "cost", "gia vốn"])) || 0;
    ensureOpeningBatchForProduct(imported, batchCost);
    stats.added += 1;
  });

  return stats;
}

function mergeImportCustomerStats(target, source) {
  target.added += source.added;
  target.codeReassigned += source.codeReassigned;
}

function buildImportCustomerMessage(stats) {
  let msg = `Đã import ${stats.added} đối tượng.`;
  if (stats.codeReassigned > 0) {
    msg += `\n${stats.codeReassigned} dòng có mã trùng đã được tự sinh mã mới (KH-xxxxxxxx).`;
  }
  return msg;
}

function importCustomers(rows) {
  const usedCodesInBatch = new Set(state.customers.map((c) => normalizeCode(c.code)).filter(Boolean));
  const stats = { added: 0, codeReassigned: 0 };

  rows.forEach((r) => {
    const name = value(r, ["name", "ten", "khach hang", "ten khach hang"]);
    if (!name) return;
    const importedCode = normalizeCode(value(r, ["code", "ma khach hang", "ma kh", "ma khach"]));
    const code = allocateCustomerCode(importedCode, usedCodesInBatch);
    if (importedCode && importedCode !== code) stats.codeReassigned += 1;

    state.customers.push({
      id: uid(),
      code,
      name,
      recordType: parseRecordType(value(r, ["record type", "recordtype", "loai doi tuong", "type", "loai"])),
      source: parseSource(value(r, ["source", "nguon", "kenh"])),
      phone: value(r, ["phone", "sdt", "dien thoai", "so dien thoai"]) || "",
      address: value(r, ["address", "dia chi"]) || "",
      email: value(r, ["email"]) || "",
      note: value(r, ["note", "ghi chu"]) || "",
    });
    stats.added += 1;
  });

  return stats;
}

function importOrders(rows) {
  rows.forEach((r) => {
    const productName = value(r, ["product", "san pham", "ten san pham"]);
    if (!productName) return;

    const product = state.products.find((p) => p.name.toLowerCase() === productName.toLowerCase());
    if (!product) return;

    const customerName = value(r, ["customer", "khach hang", "ten khach hang"]);
    const customer = state.customers.find((c) => c.name.toLowerCase() === customerName.toLowerCase());

    const typeRaw = value(r, ["type", "loai", "order type", "loai don"]).toLowerCase();
    const type = typeRaw.includes("nhap") || typeRaw.includes("purchase") ? "purchase" : "sale";

    state.orders.unshift({
      id: uid(),
      date: value(r, ["date", "ngay"]) || new Date().toISOString(),
      type,
      productId: product.id,
      customerId: customer?.id || "",
      quantity: Number(value(r, ["quantity", "so luong"])) || 0,
      unitPrice: Number(value(r, ["unit price", "price", "don gia"])) || 0,
      note: value(r, ["note", "ghi chu"]) || "",
    });
  });
}

function normalizeImportKey(key) {
  return (key || "")
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function value(row, keys) {
  const normalized = Object.fromEntries(
    Object.entries(row).map(([k, v]) => [normalizeImportKey(k), v?.toString().trim() || ""])
  );
  for (const key of keys) {
    const found = normalized[normalizeImportKey(key)];
    if (found) return found;
  }
  return "";
}

function getSampleProductDefinitions() {
  return [
    {
      name: "Cá guppy full red",
      category: "cá cảnh",
      unit: "con",
      price: 25000,
      openingStock: 100,
      openingBatchCost: 15000,
    },
    {
      name: "Máy lọc mini",
      category: "thiết bị",
      unit: "cái",
      price: 180000,
      openingStock: 15,
      openingBatchCost: 120000,
    },
  ];
}

function customerTemplateRows() {
  return [
    {
      "Tên khách hàng": "Trần Minh Anh",
      "Mã KH": "KH-00000001",
      "Loại đối tượng": "Khách hàng",
      Nguồn: "Facebook",
      "Số điện thoại": "0901000111",
      "Địa chỉ": "TP HCM",
      Email: "minhanh@email.com",
      "Ghi chú": "Khách thân thiết",
    },
    {
      "Tên khách hàng": "Công ty Thủy sinh ABC",
      "Mã KH": "KH-00000002",
      "Loại đối tượng": "Nhà cung cấp",
      Nguồn: "Zalo",
      "Số điện thoại": "0902000222",
      "Địa chỉ": "Bình Dương",
      Email: "",
      "Ghi chú": "NCC thiết bị",
    },
  ];
}

function productTemplateRows() {
  return getSampleProductDefinitions().map((p, index) => ({
    "Tên sản phẩm": p.name,
    "Mã sản phẩm": `SP-${String(index + 1).padStart(8, "0")}`,
    Loại: p.category,
    "Đơn vị": p.unit,
    "Giá bán": p.price,
    "Tồn kho": p.openingStock,
    "Giá vốn lô đầu (tuỳ chọn)": p.openingBatchCost ?? "",
  }));
}

function downloadImportTemplate() {
  if (typeof XLSX === "undefined") {
    alert("Thư viện Excel chưa tải xong. Vui lòng thử lại sau vài giây.");
    return;
  }

  const workbook = XLSX.utils.book_new();
  const date = new Date().toISOString().slice(0, 10);

  if (importModalMode === "products") {
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(productTemplateRows()),
      "Products"
    );
    XLSX.writeFile(workbook, `mau-import-san-pham-${date}.xlsx`);
    return;
  }

  if (importModalMode === "customers") {
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(customerTemplateRows()),
      "Customers"
    );
    XLSX.writeFile(workbook, `mau-import-khach-hang-${date}.xlsx`);
    return;
  }

  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(productTemplateRows()), "Products");
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet([
      {
        "Tên khách hàng": "Trần Minh Anh",
        "Loại đối tượng": "Khách hàng",
        Nguồn: "Facebook",
        "Số điện thoại": "0901000111",
        "Địa chỉ": "TP HCM",
        "Ghi chú": "Khách thân thiết",
      },
    ]),
    "Customers"
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet([
      {
        "Tên sản phẩm": "Cá guppy full red",
        "Khách hàng": "Trần Minh Anh",
        "Loại đơn": "Bán",
        "Số lượng": 10,
        "Đơn giá": 25000,
        Ngày: date,
        "Ghi chú": "",
      },
      {
        "Tên sản phẩm": "Máy lọc mini",
        "Khách hàng": "",
        "Loại đơn": "Nhập",
        "Số lượng": 15,
        "Đơn giá": 120000,
        Ngày: date,
        "Ghi chú": "",
      },
    ]),
    "Orders"
  );
  XLSX.writeFile(workbook, `mau-import-du-lieu-${date}.xlsx`);
}

function getExistingProductCodesSet() {
  return new Set(state.products.map((p) => normalizeCode(p.code)).filter(Boolean));
}

function seedSampleCustomers() {
  const hasCustomers = state.customers.length > 0;
  if (hasCustomers) {
    const ok = confirm("Bạn muốn bổ sung khách hàng mẫu? Đối tượng trùng tên sẽ được bỏ qua.");
    if (!ok) return;
  }
  const used = new Set(state.customers.map((c) => normalizeCode(c.code)).filter(Boolean));
  const samples = [
    {
      name: "Trần Minh Anh",
      recordType: "customer",
      source: "facebook",
      phone: "0901000111",
      address: "TP HCM",
      email: "minhanh@email.com",
      note: "Khách thân thiết",
    },
    {
      name: "Công ty Thủy sinh ABC",
      recordType: "supplier",
      source: "zalo",
      phone: "0902000222",
      address: "Bình Dương",
      email: "",
      note: "NCC thiết bị",
    },
  ];
  let added = 0;
  samples.forEach((def) => {
    if (hasCustomers && state.customers.some((c) => c.name.toLowerCase() === def.name.toLowerCase())) return;
    state.customers.push({ id: uid(), code: allocateCustomerCode("", used), ...def });
    added += 1;
  });
  if (!added) {
    alert(hasCustomers ? "Không có dữ liệu mẫu mới (có thể đã tồn tại)." : "Không thêm được dữ liệu mẫu.");
    return;
  }
  saveState();
  renderAll();
  alert(`Đã nạp ${added} đối tượng mẫu.`);
  closeImportModal();
}

function addSampleProducts(skipExistingNames = false) {
  const usedCodes = getExistingProductCodesSet();
  let added = 0;

  getSampleProductDefinitions().forEach((def) => {
    if (skipExistingNames && state.products.some((p) => p.name.toLowerCase() === def.name.toLowerCase())) {
      return;
    }
    const { openingBatchCost, ...fields } = def;
    const product = {
      id: uid(),
      code: allocateProductCode("", usedCodes),
      ...fields,
    };
    state.products.push(product);
    ensureOpeningBatchForProduct(product, openingBatchCost ?? 0);
    added += 1;
  });

  return added;
}

function findProductByName(name) {
  return state.products.find((p) => p.name.toLowerCase() === name.toLowerCase());
}

function seedSampleProducts() {
  const hasProducts = state.products.length > 0;
  if (hasProducts) {
    const ok = confirm("Bạn muốn bổ sung sản phẩm mẫu? Sản phẩm trùng tên sẽ được bỏ qua.");
    if (!ok) return;
  }

  const added = addSampleProducts(hasProducts);
  if (!added) {
    alert(hasProducts ? "Không có sản phẩm mẫu mới để thêm (có thể đã tồn tại)." : "Không thêm được sản phẩm mẫu.");
    return;
  }

  saveState();
  renderAll();
  alert(`Đã nạp ${added} sản phẩm mẫu (mã tự sinh, không trùng).`);
  closeImportModal();
}

function seedSampleData() {
  const hasData = state.products.length || state.customers.length || state.orders.length;
  if (hasData) {
    const ok = confirm("Dữ liệu đang tồn tại. Bạn muốn bổ sung dữ liệu mẫu?");
    if (!ok) return;
  }

  addSampleProducts(hasData);

  const p1 = findProductByName("Cá guppy full red");
  const p2 = findProductByName("Máy lọc mini");

  if (!state.customers.some((c) => normalizeImportKey(c.name) === normalizeImportKey("Trần Minh Anh"))) {
    const used = new Set(state.customers.map((c) => normalizeCode(c.code)).filter(Boolean));
    state.customers.push({
      id: uid(),
      code: allocateCustomerCode("KH-00000001", used),
      name: "Trần Minh Anh",
      recordType: "customer",
      source: "facebook",
      phone: "0901000111",
      address: "TP HCM",
      email: "",
      note: "Khách thân thiết",
    });
  }

  const c1 = state.customers.find((c) => normalizeImportKey(c.name) === normalizeImportKey("Trần Minh Anh"));
  if (p1 && p2 && c1 && !hasData) {
    state.orders.unshift(
      {
        id: uid(),
        date: new Date().toISOString(),
        type: "purchase",
        productId: p1.id,
        customerId: "",
        quantity: 100,
        unitPrice: 15000,
        note: "",
      },
      {
        id: uid(),
        date: new Date().toISOString(),
        type: "purchase",
        productId: p2.id,
        customerId: "",
        quantity: 15,
        unitPrice: 120000,
        note: "",
      },
      {
        id: uid(),
        date: new Date().toISOString(),
        type: "sale",
        productId: p1.id,
        customerId: c1.id,
        quantity: 10,
        unitPrice: 25000,
        note: "",
      }
    );
    if (!state.batches.length) {
      const migrated = migrateStateToV2({
        products: state.products,
        customers: state.customers,
        orders: state.orders,
        batches: [],
      });
      state.batches = migrated.batches;
      state.orders = migrated.orders;
    }
  }

  saveState();
  renderAll();
  closeImportModal();
}

function saveAndRender(form) {
  form.reset();
  saveState();
  renderAll();
}

function getBatchById(batchId) {
  return state.batches.find((b) => b.id === batchId);
}

function getBatchesByProduct(productId, options = {}) {
  const { onlyAvailable = false, batches = state.batches } = options;
  return batches
    .filter((b) => b.productId === productId)
    .filter((b) => !onlyAvailable || b.qtyRemaining > 0)
    .sort(compareBatchesForAllocation);
}

function calcWeightedUnitCost(allocations = []) {
  const totalQty = allocations.reduce((s, a) => s + Number(a.quantity || 0), 0);
  if (!totalQty) return 0;
  const totalCost = allocations.reduce(
    (s, a) => s + Number(a.quantity || 0) * Number(a.unitCost || 0),
    0
  );
  return totalCost / totalQty;
}

function formatBatchAllocationsSummary(allocations = []) {
  if (!allocations.length) return "—";
  return allocations
    .map((a) => {
      const batch = getBatchById(a.batchId);
      const code = batch?.lotCode || "?";
      return `${code}×${a.quantity}`;
    })
    .join(", ");
}

function generateLotCode(productId) {
  const product = state.products.find((p) => p.id === productId);
  const base = normalizeCode(product?.code || "SP").replace(/^SP-/, "") || "LOT";
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const seq = state.batches.filter((b) => b.productId === productId).length + 1;
  return `LO-${date}-${base}-${String(seq).padStart(2, "0")}`;
}

function getAvailableBatchQty(batchId, excludeOrderIds = []) {
  const batch = getBatchById(batchId);
  if (!batch) return 0;
  const exclude = new Set(excludeOrderIds);
  let qty = batch.qtyRemaining;
  state.orders.forEach((o) => {
    if (!exclude.has(o.id) || o.type !== "sale") return;
    (o.batchAllocations || []).forEach((a) => {
      if (a.batchId === batchId) qty += Number(a.quantity || 0);
    });
  });
  return qty;
}

function validateBatchAllocations(productId, allocations, excludeOrderIds = []) {
  if (!allocations?.length) return "Chưa phân bổ lô.";
  let total = 0;
  for (const a of allocations) {
    const qty = Number(a.quantity || 0);
    if (qty <= 0) return "Số lượng lô phải lớn hơn 0.";
    const batch = getBatchById(a.batchId);
    if (!batch || batch.productId !== productId) return "Lô không hợp lệ.";
    const available = getAvailableBatchQty(a.batchId, excludeOrderIds);
    if (qty > available) return `Lô ${batch.lotCode} chỉ còn ${available} SP.`;
    total += qty;
  }
  return total > 0 ? "" : "Chưa phân bổ lô.";
}

function validatePurchaseBatchItem(item, orderStatus) {
  if (orderStatus === "draft") return "";
  if (item.purchaseBatchMode === "existing") {
    if (!item.existingBatchId) return "Chọn lô để cộng tồn.";
    const batch = getBatchById(item.existingBatchId);
    if (!batch) return "Lô không tồn tại.";
    if (Number(item.unitCost) !== Number(batch.unitCost)) {
      return "Giá vốn phải khớp giá vốn lô đã chọn.";
    }
    return "";
  }
  if (!item.lotCode?.trim()) return "Nhập mã lô.";
  const dup = state.batches.some(
    (b) => b.lotCode.toUpperCase() === item.lotCode.trim().toUpperCase()
  );
  if (dup) return "Mã lô đã tồn tại.";
  return "";
}

function revertOrderLineBatchEffects(order) {
  if (!order || order.status === "draft" || order.status === "cancelled") return;
  const allocations = order.batchAllocations || [];
  if (order.type === "sale") {
    allocations.forEach((a) => {
      const batch = getBatchById(a.batchId);
      if (batch) batch.qtyRemaining += Number(a.quantity || 0);
    });
    return;
  }
  if (order.type === "purchase") {
    allocations.forEach((a) => {
      const batch = getBatchById(a.batchId);
      if (!batch) return;
      const qty = Number(a.quantity || 0);
      batch.qtyRemaining = Math.max(0, batch.qtyRemaining - qty);
      batch.qtyInitial = Math.max(0, batch.qtyInitial - qty);
    });
  }
}

function applyPurchaseBatchForLine(order, item) {
  const qty = Math.max(0, Number(order.quantity || item.quantity) || 0);
  const unitCost = Math.max(0, Number(order.unitCost || item.unitCost) || 0);

  if (item.purchaseBatchMode === "existing" && item.existingBatchId) {
    const batch = getBatchById(item.existingBatchId);
    if (!batch) throw new Error("Lô không tồn tại.");
    batch.qtyInitial += qty;
    batch.qtyRemaining += qty;
    order.batchAllocations = [{ batchId: batch.id, quantity: qty, unitCost: batch.unitCost }];
    order.unitCost = batch.unitCost;
    return;
  }

  const batch = normalizeBatchRecord({
    id: uid(),
    productId: order.productId,
    lotCode: (item.lotCode || generateLotCode(order.productId)).trim().toUpperCase(),
    receivedAt: item.receivedAt || order.date || new Date().toISOString(),
    expiryDate: item.expiryDate || "",
    unitCost,
    qtyInitial: qty,
    qtyRemaining: qty,
    warehouse: item.warehouse || order.warehouse || "main",
    sourceOrderCode: order.orderCode || "",
    note: item.batchNote || "",
  });
  state.batches.push(batch);
  order.batchAllocations = [{ batchId: batch.id, quantity: qty, unitCost }];
  order.unitCost = unitCost;
}

function applySaleBatchForLine(order) {
  const allocations = (order.batchAllocations || []).map((a) => ({
    batchId: a.batchId,
    quantity: Number(a.quantity || 0),
    unitCost: Number(a.unitCost || 0),
  }));
  allocations.forEach((a) => {
    const batch = getBatchById(a.batchId);
    if (!batch) throw new Error("Lô không tồn tại.");
    if (a.quantity > batch.qtyRemaining) {
      throw new Error(`Lô ${batch.lotCode} không đủ tồn.`);
    }
    batch.qtyRemaining -= a.quantity;
  });
  order.unitCost = calcWeightedUnitCost(allocations);
  order.batchAllocations = allocations;
}

function revertOrdersByCode(orderCode) {
  getOrdersByCode(orderCode).forEach((o) => revertOrderLineBatchEffects(o));
}

// ─── DỮ LIỆU MẶC ĐỊNH (nhúng sẵn vào app) ────────────────────────────────────
// Khi localStorage trống (lần đầu mở hoặc sau khi xóa cache), app tự dùng
// bộ dữ liệu này. Mọi thay đổi sau đó vẫn được lưu vào localStorage bình thường.
function getDefaultState() {
  return {
    products: [
      {"id":"yfakqgpf","code":"SP-00000001","name":"gau co tai1","category":"khác","unit":"cái","price":60000,"openingStock":5,"image":""},
      {"id":"k8qfskgv","code":"SP-00000002","name":"gau co tai2","category":"khác","unit":"cái","price":60000,"openingStock":5,"image":""},
      {"id":"mnrgt82x","code":"SP-00000003","name":"gau co tai3","category":"khác","unit":"cái","price":60000,"openingStock":5,"image":""},
      {"id":"ai2egmoe","code":"SP-00000004","name":"gau no1","category":"khác","unit":"cái","price":50000,"openingStock":5,"image":""},
      {"id":"ptb1vu71","code":"SP-00000005","name":"gau yem1","category":"khác","unit":"cái","price":50000,"openingStock":5,"image":""},
      {"id":"2cdr7r9n","code":"SP-00000006","name":"gau yem2","category":"khác","unit":"cái","price":50000,"openingStock":5,"image":""},
      {"id":"xoyqyvxc","code":"SP-00000007","name":"gau yem3","category":"khác","unit":"cái","price":50000,"openingStock":5,"image":""},
      {"id":"oc80iz9r","code":"SP-00000008","name":"gau yem4","category":"khác","unit":"cái","price":50000,"openingStock":5,"image":""},
      {"id":"m3brrhaw","code":"SP-00000009","name":"gau yem5","category":"khác","unit":"cái","price":50000,"openingStock":5,"image":""},
      {"id":"knrm3m0n","code":"SP-00000010","name":"gau yem6","category":"khác","unit":"cái","price":50000,"openingStock":5,"image":""},
      {"id":"3juswex1","code":"SP-00000011","name":"gau1","category":"khác","unit":"cái","price":90000,"openingStock":3,"image":""},
      {"id":"y9ohrs3f","code":"SP-00000012","name":"gau2","category":"khác","unit":"cái","price":90000,"openingStock":5,"image":""},
      {"id":"fvn3ax3a","code":"SP-00000013","name":"gau3","category":"khác","unit":"cái","price":90000,"openingStock":5,"image":""},
      {"id":"2qahr6oa","code":"SP-00000014","name":"gau4","category":"khác","unit":"cái","price":90000,"openingStock":5,"image":""},
      {"id":"o5ud6fw5","code":"SP-00000015","name":"gau5","category":"khác","unit":"cái","price":90000,"openingStock":3,"image":""},
      {"id":"skgu0e7z","code":"SP-00000016","name":"sao1","category":"khác","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"hvyq9zcj","code":"SP-00000017","name":"sao2","category":"khác","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"fjxz4v0i","code":"SP-00000018","name":"sao3","category":"khác","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"sqkj0olc","code":"SP-00000019","name":"sao4","category":"khác","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"bz0uz90b","code":"SP-00000020","name":"sao5","category":"khác","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"xlkuqjp8","code":"SP-00000021","name":"sao6","category":"khác","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"vw8l8dop","code":"SP-00000022","name":"sao7","category":"khác","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"ztz9uukz","code":"SP-00000023","name":"sao8","category":"khác","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"bvfvwb9o","code":"SP-00000024","name":"scrun1","category":"scrunchie","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"goj0gaq5","code":"SP-00000025","name":"scrun10","category":"scrunchie","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"tbdxr2bw","code":"SP-00000026","name":"scrun11","category":"scrunchie","unit":"cái","price":10000,"openingStock":10,"image":""},
      {"id":"40hwpq2f","code":"SP-00000027","name":"scrun12","category":"scrunchie","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"6sqaf5bo","code":"SP-00000028","name":"scrun13","category":"scrunchie","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"qs6wx4hx","code":"SP-00000029","name":"scrun14","category":"scrunchie","unit":"cái","price":10000,"openingStock":10,"image":""},
      {"id":"ws3dup6x","code":"SP-00000030","name":"scrun15","category":"scrunchie","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"c6u6zfao","code":"SP-00000031","name":"scrun16","category":"scrunchie","unit":"cái","price":10000,"openingStock":5,"image":""},
      {"id":"4fmnkx35","code":"SP-00000032","name":"scrun17","category":"scrunchie","unit":"cái","price":10000,"openingStock":5,"image":""},
      {"id":"owslhvmm","code":"SP-00000033","name":"scrun2","category":"scrunchie","unit":"cái","price":10000,"openingStock":10,"image":""},
      {"id":"g09ksq4g","code":"SP-00000034","name":"scrun3","category":"scrunchie","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"5ilirxhq","code":"SP-00000035","name":"scrun4","category":"scrunchie","unit":"cái","price":10000,"openingStock":10,"image":""},
      {"id":"syvt0ngh","code":"SP-00000036","name":"scrun5","category":"scrunchie","unit":"cái","price":15000,"openingStock":5,"image":""},
      {"id":"7r8jju3z","code":"SP-00000037","name":"scrun6","category":"scrunchie","unit":"cái","price":10000,"openingStock":5,"image":""},
      {"id":"y2ivnrsu","code":"SP-00000038","name":"scrun7","category":"scrunchie","unit":"cái","price":10000,"openingStock":5,"image":""},
      {"id":"j1v1j3pp","code":"SP-00000039","name":"scrun8","category":"scrunchie","unit":"cái","price":10000,"openingStock":10,"image":""},
      {"id":"7m881b0k","code":"SP-00000040","name":"scrun9","category":"scrunchie","unit":"cái","price":10000,"openingStock":10,"image":""}
    ],
    customers: [],
    orders: [],
    batches: [
      {"id":"kqz3nwq9","productId":"yfakqgpf","lotCode":"LO-OPEN-SP-00000001","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":27462,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"v9hvbkz3","productId":"k8qfskgv","lotCode":"LO-OPEN-SP-00000002","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":27462,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"sq56z7jz","productId":"mnrgt82x","lotCode":"LO-OPEN-SP-00000003","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":27462,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"jzbz2qfe","productId":"ai2egmoe","lotCode":"LO-OPEN-SP-00000004","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":23482,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"zk94qjl7","productId":"ptb1vu71","lotCode":"LO-OPEN-SP-00000005","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":23482,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"a5wi6fsf","productId":"2cdr7r9n","lotCode":"LO-OPEN-SP-00000006","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":23482,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"vry5zwyh","productId":"xoyqyvxc","lotCode":"LO-OPEN-SP-00000007","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":23482,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"8s3j5093","productId":"oc80iz9r","lotCode":"LO-OPEN-SP-00000008","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":23482,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"m290mm1s","productId":"m3brrhaw","lotCode":"LO-OPEN-SP-00000009","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":23482,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"ixk15npg","productId":"knrm3m0n","lotCode":"LO-OPEN-SP-00000010","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":23482,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"qs7ynlto","productId":"3juswex1","lotCode":"LO-OPEN-SP-00000011","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":43382,"qtyInitial":3,"qtyRemaining":3,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"3ueyzsb8","productId":"y9ohrs3f","lotCode":"LO-OPEN-SP-00000012","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":39402,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"0rza6o9v","productId":"fvn3ax3a","lotCode":"LO-OPEN-SP-00000013","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":39402,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"8nzx38e2","productId":"2qahr6oa","lotCode":"LO-OPEN-SP-00000014","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":43382,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"887k439g","productId":"o5ud6fw5","lotCode":"LO-OPEN-SP-00000015","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":43382,"qtyInitial":3,"qtyRemaining":3,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"bxxidd4z","productId":"skgu0e7z","lotCode":"LO-OPEN-SP-00000016","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":4776,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"6jmam5t1","productId":"hvyq9zcj","lotCode":"LO-OPEN-SP-00000017","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":5174,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"eoab1j5u","productId":"fjxz4v0i","lotCode":"LO-OPEN-SP-00000018","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":4776,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"62pi059s","productId":"sqkj0olc","lotCode":"LO-OPEN-SP-00000019","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":4378,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"ykwk0rp3","productId":"bz0uz90b","lotCode":"LO-OPEN-SP-00000020","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":4776,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"30cxei22","productId":"xlkuqjp8","lotCode":"LO-OPEN-SP-00000021","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":4378,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"bwq9m3d7","productId":"vw8l8dop","lotCode":"LO-OPEN-SP-00000022","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":4378,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"tkzl0n1m","productId":"ztz9uukz","lotCode":"LO-OPEN-SP-00000023","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":5572,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"2ybb484h","productId":"bvfvwb9o","lotCode":"LO-OPEN-SP-00000024","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":5771,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"wrvfk8qg","productId":"goj0gaq5","lotCode":"LO-OPEN-SP-00000025","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":5970,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"p5nxy18w","productId":"tbdxr2bw","lotCode":"LO-OPEN-SP-00000026","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":3781,"qtyInitial":10,"qtyRemaining":10,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"cn1gjen7","productId":"40hwpq2f","lotCode":"LO-OPEN-SP-00000027","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":6368,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"55fsirgq","productId":"6sqaf5bo","lotCode":"LO-OPEN-SP-00000028","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":5771,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"7nwfmks7","productId":"qs6wx4hx","lotCode":"LO-OPEN-SP-00000029","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":2825,"qtyInitial":10,"qtyRemaining":10,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"591cptc1","productId":"ws3dup6x","lotCode":"LO-OPEN-SP-00000030","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":6805,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"g2gzrqed","productId":"c6u6zfao","lotCode":"LO-OPEN-SP-00000031","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":4577,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"abky6hxh","productId":"4fmnkx35","lotCode":"LO-OPEN-SP-00000032","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":3781,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"imweau13","productId":"owslhvmm","lotCode":"LO-OPEN-SP-00000033","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":4577,"qtyInitial":10,"qtyRemaining":10,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"6vu9mov2","productId":"g09ksq4g","lotCode":"LO-OPEN-SP-00000034","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":5572,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"xja3wtku","productId":"5ilirxhq","lotCode":"LO-OPEN-SP-00000035","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":2388,"qtyInitial":10,"qtyRemaining":10,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"2itdl4v1","productId":"syvt0ngh","lotCode":"LO-OPEN-SP-00000036","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":5771,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"ub7gu5b8","productId":"7r8jju3z","lotCode":"LO-OPEN-SP-00000037","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":3781,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"lucmzav0","productId":"y2ivnrsu","lotCode":"LO-OPEN-SP-00000038","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":2587,"qtyInitial":5,"qtyRemaining":5,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"94y7b3fh","productId":"j1v1j3pp","lotCode":"LO-OPEN-SP-00000039","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":3064,"qtyInitial":10,"qtyRemaining":10,"warehouse":"main","sourceOrderCode":"","note":""},
      {"id":"bed8vlfj","productId":"7m881b0k","lotCode":"LO-OPEN-SP-00000040","receivedAt":"2026-06-03T00:00:00.000Z","expiryDate":"","unitCost":2587,"qtyInitial":10,"qtyRemaining":10,"warehouse":"main","sourceOrderCode":"","note":""}
    ],
    promotions: [
      {"id":"promo-fp-scrunchie","name":"Đồng giá 12k/15k cho scrunchie","type":"flat_price","value":0,"buyQty":0,"getQty":0,"minOrderAmount":0,"startDate":"","endDate":"","active":true,"note":"Scrunchie nhỏ 12.000đ — Scrunchie lớn 15.000đ"},
      {"id":"promo-freeship-150k","name":"Freeship cho đơn hàng trên 150k","type":"freeship","value":0,"buyQty":0,"getQty":0,"minOrderAmount":150000,"startDate":"","endDate":"","active":true,"note":"Miễn phí vận chuyển cho đơn từ 150.000đ trở lên"},
      {"id":"promo-buybear-scrunchie","name":"Mua gấu tặng 1 scrunchie bất kỳ","type":"buy_x_get_y","value":0,"buyQty":1,"getQty":1,"minOrderAmount":0,"startDate":"","endDate":"","active":true,"note":"Mua bất kỳ sản phẩm gấu, tặng kèm 1 scrunchie tuỳ chọn"},
      {"id":"promo-gift-sticker","name":"Tặng sticker ngẫu nhiên cho khách có đơn hàng","type":"gift","value":0,"buyQty":0,"getQty":0,"minOrderAmount":0,"startDate":"","endDate":"","active":true,"note":"Mỗi đơn hàng được tặng kèm 1 sticker ngẫu nhiên"}
    ]
  };
}

function loadState() {
  let raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    raw = localStorage.getItem(STORAGE_KEY_LEGACY);
    if (raw) {
      try {
        const legacy = JSON.parse(raw);
        const migrated = migrateStateToV2(legacy);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      } catch {
        // Lỗi parse legacy → dùng dữ liệu mặc định
        const def = getDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
        return def;
      }
    }
    // Không có localStorage nào → dùng dữ liệu mặc định nhúng trong app
    const def = getDefaultState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
    return def;
  }
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data.batches)) data.batches = [];
    if (!Array.isArray(data.promotions)) data.promotions = [];
    data.batches.forEach(normalizeBatchRecord);
    normalizeOrdersBatchFields(data.orders);
    const hasActiveOrders = (data.orders || []).some(
      (o) => (o.status || "draft") !== "draft" && o.status !== "cancelled"
    );
    if (!data.batches.length && hasActiveOrders) {
      return migrateStateToV2(data);
    }
    return data;
  } catch {
    // Lỗi parse localStorage → reset về dữ liệu mặc định
    const def = getDefaultState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
    return def;
  }
}

function normalizeOrdersBatchFields(orders = []) {
  orders.forEach((o) => {
    if (!Array.isArray(o.batchAllocations)) o.batchAllocations = [];
  });
}

function migrateStateToV2(legacy) {
  const data = {
    products: legacy.products || [],
    customers: legacy.customers || [],
    orders: legacy.orders || [],
    batches: [],
  };
  normalizeOrdersBatchFields(data.orders);

  data.products.forEach((p) => {
    const opening = Math.max(0, Number(p.openingStock || 0));
    if (opening <= 0) return;
    const code = normalizeCode(p.code || "SP");
    data.batches.push(
      normalizeBatchRecord({
        id: uid(),
        productId: p.id,
        lotCode: `LO-OPEN-${code}`,
        receivedAt: new Date(0).toISOString(),
        expiryDate: "",
        unitCost: Math.max(0, Number(p.unitCost || 0)),
        qtyInitial: opening,
        qtyRemaining: opening,
        warehouse: "main",
        sourceOrderCode: "",
        note: "Tồn đầu kỳ",
      })
    );
  });

  const ordersSorted = [...data.orders].sort((a, b) => new Date(a.date) - new Date(b.date));
  const lineIndexByCode = new Map();

  ordersSorted.forEach((o) => {
    if ((o.status || "draft") === "draft" || o.status === "cancelled") return;

    if (o.type === "purchase") {
      const qty = Math.max(0, Number(o.quantity || 0));
      const unitCost = Math.max(0, Number(o.unitCost || 0));
      const key = orderCodeKey(o.orderCode);
      const lineIdx = (lineIndexByCode.get(key) || 0) + 1;
      lineIndexByCode.set(key, lineIdx);
      const batch = normalizeBatchRecord({
        id: uid(),
        productId: o.productId,
        lotCode: `LO-${key.replace(/[^A-Z0-9]/gi, "")}-${lineIdx}`,
        receivedAt: o.date || new Date().toISOString(),
        expiryDate: "",
        unitCost,
        qtyInitial: qty,
        qtyRemaining: qty,
        warehouse: o.warehouse || "main",
        sourceOrderCode: o.orderCode || "",
        note: "",
      });
      data.batches.push(batch);
      o.batchAllocations = [{ batchId: batch.id, quantity: qty, unitCost }];
      return;
    }

    if (o.type === "sale") {
      const qty = Math.max(0, Number(o.quantity || 0));
      const allocations = fifoAllocateForProduct(data.batches, o.productId, qty, o.id);
      o.batchAllocations = allocations;
      if (allocations.length) {
        const totalCost = allocations.reduce((s, a) => s + a.quantity * a.unitCost, 0);
        const totalQty = allocations.reduce((s, a) => s + a.quantity, 0);
        if (totalQty > 0) o.unitCost = totalCost / totalQty;
        updateOrderLineFinancials(o);
      } else if (qty > 0) {
        console.warn("[migrate] Không đủ lô cho đơn bán", o.orderCode, o.productId, qty);
      }
    }
  });

  return data;
}

function fifoAllocateForProduct(batches, productId, quantity, excludeOrderId = null) {
  const need = Math.max(0, Number(quantity) || 0);
  if (!need) return [];
  const available = getBatchesByProduct(productId, { onlyAvailable: true, batches });
  const allocations = [];
  let left = need;

  for (const batch of available) {
    if (left <= 0) break;
    const take = Math.min(left, batch.qtyRemaining);
    if (take <= 0) continue;
    batch.qtyRemaining -= take;
    allocations.push({ batchId: batch.id, quantity: take, unitCost: batch.unitCost });
    left -= take;
  }

  if (left > 0 && excludeOrderId) {
    console.warn("[fifo] Thiếu tồn lô", productId, "thiếu", left);
  }
  return allocations;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function money(v) {
  return Number(v || 0).toLocaleString("vi-VN") + " VND";
}

function moneyKpiDisplay(v) {
  return `${Number(v || 0).toLocaleString("vi-VN")}\u00a0VND`;
}

function overviewKpiCard(item) {
  const isUp = item.delta >= 0;
  const arrow = isUp ? "↑" : "↓";
  const deltaText = `${arrow} ${Math.abs(item.delta).toFixed(0)}% so với kỳ trước`;
  return `<article class="card overview-kpi-card tone-${item.tone}">
    <div class="overview-kpi-icon-wrap" aria-hidden="true">${item.icon}</div>
    <div class="overview-kpi-body">
      <h3>${item.label}</h3>
      <strong>${item.value}</strong>
      <small class="${isUp ? "up" : "down"}">${deltaText}</small>
    </div>
  </article>`;
}

function card(item) {
  return overviewKpiCard(item);
}

function openModal(wide = false) {
  el.editModal.classList.add("open");
  el.editModal.setAttribute("aria-hidden", "false");
  el.editModal.querySelector(".modal-card")?.classList.toggle("modal-card-wide", wide);
}

function closeModal() {
  el.editModal.classList.remove("open");
  el.editModal.setAttribute("aria-hidden", "true");
  el.editModal.querySelector(".modal-card")?.classList.remove("modal-card-wide");
  el.modalForm.innerHTML = "";
  el.modalForm.className = "modal-form";
  editState.entity = "";
  editState.id = "";
  editState.orderCode = "";
}

function fieldText(name, label, value, required = false) {
  return `<div class="field">
    <label for="modal-${name}">${escapeHtml(label)}</label>
    <input id="modal-${name}" name="${name}" value="${escapeHtml(value || "")}" ${required ? "required" : ""} />
  </div>`;
}

function fieldReadonly(label, value) {
  return `<div class="field">
    <label>${escapeHtml(label)}</label>
    <input value="${escapeHtml(value || "")}" readonly disabled class="field-readonly" />
  </div>`;
}

function fieldNumber(name, label, value, min = 0, max) {
  const maxAttr = max !== undefined ? ` max="${max}"` : "";
  return `<div class="field">
    <label for="modal-${name}">${escapeHtml(label)}</label>
    <input id="modal-${name}" type="number" name="${name}" min="${min}"${maxAttr} value="${value ?? 0}" required />
  </div>`;
}

function fieldDate(name, label, isoValue, required = false) {
  const dateVal = isoValue ? new Date(isoValue).toISOString().slice(0, 10) : "";
  return `<div class="field">
    <label for="modal-${name}">${escapeHtml(label)}</label>
    <input id="modal-${name}" type="date" name="${name}" value="${dateVal}" ${required ? "required" : ""} />
  </div>`;
}

function fieldTextarea(name, label, value, extraClass = "") {
  return `<div class="field ${extraClass}">
    <label for="modal-${name}">${escapeHtml(label)}</label>
    <textarea id="modal-${name}" name="${name}" rows="3">${escapeHtml(value || "")}</textarea>
  </div>`;
}

function fieldSelect(name, label, options, selected, required = true) {
  return `<div class="field">
    <label for="modal-${name}">${escapeHtml(label)}</label>
    <select id="modal-${name}" name="${name}" ${required ? "required" : ""}>
      ${options
        .map((opt) => `<option value="${opt.value}" ${opt.value === selected ? "selected" : ""}>${escapeHtml(opt.label)}</option>`)
        .join("")}
    </select>
  </div>`;
}

function modalActions(extraClass = "") {
  return `<div class="modal-actions ${extraClass}">
    <button type="button" class="btn-muted" data-action="close-modal">Hủy</button>
    <button type="submit">Lưu thay đổi</button>
  </div>`;
}

function orderGroupActionButtons(orderCode, status) {
  const canComplete = status !== "done" && status !== "cancelled";
  return `
    <div class="row-actions">
      <button type="button" class="btn-inline edit icon-action" title="Sửa" data-action="edit" data-id="${escapeHtml(orderCode)}" data-entity="order-group">✎</button>
      ${
        canComplete
          ? `<button type="button" class="btn-inline complete icon-action" title="Hoàn thành đơn" data-action="complete" data-id="${escapeHtml(orderCode)}" data-entity="order-group">✓</button>`
          : ""
      }
      <button type="button" class="btn-inline delete icon-action" title="Xóa" data-action="delete" data-id="${escapeHtml(orderCode)}" data-entity="order-group">🗑</button>
    </div>
  `;
}

function actionButtons(entity, id, variant = "icon") {
  if (variant === "labeled") {
    return `
      <div class="row-actions">
        <button type="button" class="btn-inline edit labeled" title="Sửa" data-action="edit" data-id="${id}" data-entity="${entity}">✎ Sửa</button>
        <button type="button" class="btn-inline delete labeled" title="Xóa" data-action="delete" data-id="${id}" data-entity="${entity}">🗑 Xóa</button>
      </div>
    `;
  }
  return `
    <div class="row-actions">
      <button type="button" class="btn-inline edit icon-action" title="Sửa" data-action="edit" data-id="${id}" data-entity="${entity}">✎</button>
      <button type="button" class="btn-inline delete icon-action" title="Xóa" data-action="delete" data-id="${id}" data-entity="${entity}">🗑</button>
    </div>
  `;
}

function statusChip(status) {
  const map = {
    draft: { label: "Mới", cls: "draft" },
    shipping: { label: "Đang giao", cls: "shipping" },
    done: { label: "Hoàn thành", cls: "done" },
    cancelled: { label: "Đã hủy", cls: "cancelled" },
  };
  const item = map[status] || map.draft;
  return `<span class="status-chip ${item.cls}">${item.label}</span>`;
}

function getGroupedOrders() {
  const map = new Map();
  state.orders.forEach((o) => {
    const key = (o.orderCode || `DH-${o.id.slice(0, 6).toUpperCase()}`).toUpperCase();
    const productName = state.products.find((p) => p.id === o.productId)?.name || "N/A";
    const customerName = state.customers.find((c) => c.id === o.customerId)?.name || "Khách lẻ/NCC";
    const quantity = Number(o.quantity || 0);
    const lineCost = Number(o.unitCost || 0) * quantity;
    const lineRevenue = Number(o.unitPrice || 0) * quantity;
    const lineProfit = lineRevenue - lineCost;
    const current = map.get(key) || {
      orderCode: key,
      date: o.date,
      type: o.type,
      status: o.status || "draft",
      customerName,
      items: [],
      subtotal: 0,
      discountAmount: 0,
      shippingFee: Number(o.shippingFee || 0),
      totalQty: 0,
      totalCost: 0,
      totalRevenue: 0,
      totalProfit: 0,
      lineCount: 0,
    };
    current.items.push({
      productName,
      quantity,
      unitCost: Number(o.unitCost || 0),
      unitPrice: Number(o.unitPrice || 0),
      lineCost,
      lineRevenue,
      lineProfit,
    });
    current.totalQty += quantity;
    current.subtotal += lineRevenue;
    current.discountAmount += Number(o.discountAmount || 0);
    current.totalCost += lineCost;
    current.lineCount += 1;
    if (new Date(o.date) > new Date(current.date)) current.date = o.date;
    current.totalRevenue = current.subtotal - current.discountAmount + current.shippingFee;
    current.totalProfit = current.totalRevenue - current.totalCost;
    map.set(key, current);
  });
  return [...map.values()].sort((a, b) => new Date(b.date) - new Date(a.date));
}

function renderOrderItemLines(items, picker) {
  return items.map((item) => `<div class="order-line-item">${picker(item)}</div>`).join("");
}

function stockStatus(stock) {
  const type = getProductStockType(stock);
  if (type === "in-stock") return `<span class="status-pill in-stock">Còn hàng</span>`;
  if (type === "low-stock") return `<span class="status-pill low-stock">Sắp hết hàng</span>`;
  return `<span class="status-pill out-stock">Hết hàng</span>`;
}

function parseProductCodeNumber(code) {
  const match = normalizeCode(code).match(/^SP-(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function formatProductCode(num) {
  return `SP-${String(num).padStart(8, "0")}`;
}

function allocateProductCode(preferredCode = "", usedInBatch = new Set()) {
  const preferred = normalizeCode(preferredCode);
  if (preferred && !isProductCodeExists(preferred) && !usedInBatch.has(preferred)) {
    usedInBatch.add(preferred);
    return preferred;
  }

  let num = Math.max(
    state.products.reduce((max, p) => Math.max(max, parseProductCodeNumber(p.code)), 0),
    ...[...usedInBatch].map((c) => parseProductCodeNumber(c)),
    0
  );

  let code = "";
  do {
    num += 1;
    code = formatProductCode(num);
  } while (isProductCodeExists(code) || usedInBatch.has(code));

  usedInBatch.add(code);
  return code;
}

function generateProductCode() {
  return allocateProductCode();
}

function parseCustomerCodeNumber(code) {
  const match = normalizeCode(code).match(/^KH-(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function formatCustomerCode(num) {
  return `KH-${String(num).padStart(8, "0")}`;
}

function isCustomerCodeExists(code, excludeId = "") {
  return state.customers.some(
    (c) => normalizeCode(c.code) === normalizeCode(code) && c.id !== excludeId
  );
}

function allocateCustomerCode(preferredCode = "", usedInBatch = new Set()) {
  const preferred = normalizeCode(preferredCode);
  if (preferred && !isCustomerCodeExists(preferred) && !usedInBatch.has(preferred)) {
    usedInBatch.add(preferred);
    return preferred;
  }
  let num = Math.max(
    state.customers.reduce((max, c) => Math.max(max, parseCustomerCodeNumber(c.code)), 0),
    ...[...usedInBatch].map((c) => parseCustomerCodeNumber(c)),
    0
  );
  let code = "";
  do {
    num += 1;
    code = formatCustomerCode(num);
  } while (isCustomerCodeExists(code) || usedInBatch.has(code));
  usedInBatch.add(code);
  return code;
}

function generateCustomerCode() {
  return allocateCustomerCode();
}

function normalizeCode(code) {
  return (code || "").trim().toUpperCase();
}

function isProductCodeExists(code, excludeId = "") {
  return state.products.some((p) => normalizeCode(p.code) === normalizeCode(code) && p.id !== excludeId);
}

function getProductName(productId) {
  return state.products.find((p) => p.id === productId)?.name || "";
}

function getCustomerName(customerId) {
  return state.customers.find((c) => c.id === customerId)?.name || "";
}

function recordTypeOptions() {
  return [
    { value: "customer", label: "Khách hàng" },
    { value: "supplier", label: "Nhà cung cấp" },
  ];
}

function shippingCarrierOptions() {
  return SHIPPING_CARRIERS.filter((item) => item.value !== "");
}

function normalizeShippingCarrierValue(value) {
  const raw = (value || "").toString().trim();
  if (!raw) return "";
  const lower = raw.toLowerCase();
  if (SHIPPING_CARRIERS.some((item) => item.value === lower)) return lower;
  if (SHIPPING_CARRIERS.some((item) => item.value === raw)) return raw;

  const aliases = {
    ghn: "ghn",
    "giao hàng nhanh": "ghn",
    "viettel post": "viettel_post",
    viettelpost: "viettel_post",
    "viettel-post": "viettel_post",
    ghtk: "ghtk",
    "giao hàng tiết kiệm": "ghtk",
    vnpost: "vnpost",
    "vn post": "vnpost",
    "j&t": "jtexpress",
    "j&t express": "jtexpress",
    jtexpress: "jtexpress",
    "ninja van": "ninjavan",
    grab: "grab",
    ahamove: "ahamove",
    "shopee express": "shopee_express",
    "lazada express": "lazada_express",
    "tu giao": "tu_giao",
    "tự giao": "tu_giao",
    "khach den lay": "tu_giao",
  };
  if (aliases[lower]) return aliases[lower];

  const byLabel = SHIPPING_CARRIERS.find((item) => item.label.toLowerCase() === lower);
  if (byLabel) return byLabel.value;

  return "khac";
}

function getShippingCarrierLabel(value) {
  const key = normalizeShippingCarrierValue(value);
  if (!key) return "—";
  return SHIPPING_CARRIERS.find((item) => item.value === key)?.label || value;
}

function renderOrderShippingCarrierSelect(selected = "") {
  if (!el.orderShippingCarrier) return;
  const normalized = normalizeShippingCarrierValue(selected || el.orderShippingCarrier.value);
  el.orderShippingCarrier.innerHTML = SHIPPING_CARRIERS.map(
    (item) =>
      `<option value="${item.value}" ${item.value === normalized ? "selected" : ""}>${escapeHtml(item.label)}</option>`
  ).join("");
}

function sourceOptions() {
  return [
    { value: "facebook", label: "Facebook" },
    { value: "zalo", label: "Zalo" },
    { value: "ads", label: "Ads" },
    { value: "website", label: "Website" },
    { value: "gioi-thieu", label: "Giới thiệu" },
    { value: "khac", label: "Khác" },
  ];
}

function getRecordTypeLabel(recordType) {
  const found = recordTypeOptions().find((item) => item.value === recordType);
  return found?.label || "Khách hàng";
}

function getSourceLabel(source) {
  const found = sourceOptions().find((item) => item.value === source);
  return found?.label || "Khác";
}

function parseRecordType(raw) {
  const val = (raw || "").toLowerCase();
  if (val.includes("nhà cung cấp") || val.includes("ncc") || val.includes("supplier")) return "supplier";
  return "customer";
}

function parseSource(raw) {
  const val = (raw || "").toLowerCase();
  if (val.includes("facebook") || val.includes("fb")) return "facebook";
  if (val.includes("zalo")) return "zalo";
  if (val.includes("ads") || val.includes("quảng cáo") || val.includes("quang cao")) return "ads";
  if (val.includes("website") || val.includes("web")) return "website";
  if (val.includes("giới thiệu") || val.includes("gioi thieu")) return "gioi-thieu";
  return "khac";
}

function escapeHtml(str) {
  return (str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// ─── PRODUCT IMAGE ────────────────────────────────────────────────────────────

function resizeImageFile(file, maxPx = 160, quality = 0.78) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(maxPx / img.width, maxPx / img.height, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function fieldImageUpload(currentImage = "") {
  const imgHtml = currentImage
    ? `<div class="modal-img-preview"><img src="${escapeHtml(currentImage)}" alt="" /><button type="button" class="modal-img-remove" onclick="_pendingProductImage='';document.getElementById('modal-img-preview').innerHTML='';document.getElementById('modal-img-preview').hidden=true;">✕ Xóa ảnh</button></div>`
    : "";
  return `<div class="field field-image">
    <label>Hình ảnh sản phẩm</label>
    <div class="product-img-row">
      <label class="product-img-file-btn btn-muted">
        📷 Chọn ảnh
        <input type="file" id="modal-img-file" accept="image/*" hidden />
      </label>
      <input id="modal-img-url" type="url" placeholder="Hoặc dán URL ảnh..." class="product-img-url-input" />
    </div>
    <div id="modal-img-preview" class="product-img-preview"${currentImage ? "" : " hidden"}>${imgHtml}</div>
  </div>`;
}

function setupModalImageUpload() {
  const fileInput = document.getElementById("modal-img-file");
  const urlInput = document.getElementById("modal-img-url");
  const preview = document.getElementById("modal-img-preview");

  fileInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await resizeImageFile(file);
    _pendingProductImage = dataUrl;
    if (preview) {
      preview.innerHTML = `<div class="modal-img-preview"><img src="${dataUrl}" alt="" /><button type="button" class="modal-img-remove" onclick="_pendingProductImage='';document.getElementById('modal-img-preview').innerHTML='';document.getElementById('modal-img-preview').hidden=true;">✕ Xóa ảnh</button></div>`;
      preview.hidden = false;
    }
  });

  urlInput?.addEventListener("blur", (e) => {
    const url = e.target.value.trim();
    if (!url) return;
    _pendingProductImage = url;
    if (preview) {
      preview.innerHTML = `<div class="modal-img-preview"><img src="${escapeHtml(url)}" alt="" onerror="this.style.opacity='.3'" /><button type="button" class="modal-img-remove" onclick="_pendingProductImage='';document.getElementById('modal-img-preview').innerHTML='';document.getElementById('modal-img-preview').hidden=true;">✕ Xóa ảnh</button></div>`;
      preview.hidden = false;
    }
  });
}

// ─── PROMO PROGRAMS ───────────────────────────────────────────────────────────

function promoTypeLabel(type) {
  return {
    percent: "Giảm %",
    fixed: "Giảm tiền cố định",
    buy_x_get_y: "Mua X tặng Y",
    flat_price: "Đồng giá",
    freeship: "Miễn phí ship",
    gift: "Quà tặng kèm",
  }[type] || type;
}

function promoValueDisplay(promo) {
  if (promo.type === "percent") return `-${promo.value}%`;
  if (promo.type === "fixed") return `-${Number(promo.value).toLocaleString("vi-VN")} VND`;
  if (promo.type === "buy_x_get_y") return `Mua ${promo.buyQty} tặng ${promo.getQty}`;
  if (promo.type === "flat_price") return promo.note ? promo.note.split(" ")[0] || "Đồng giá" : "Đồng giá";
  if (promo.type === "freeship") return "Miễn phí ship";
  if (promo.type === "gift") return "Quà tặng kèm";
  return promo.note || "—";
}

function isPromoActive(promo) {
  if (!promo.active) return false;
  const today = new Date().toISOString().slice(0, 10);
  if (promo.startDate && today < promo.startDate) return false;
  if (promo.endDate && today > promo.endDate) return false;
  return true;
}

function onPromoTypeChange() {
  const type = el.promoTypeSelect?.value;
  const needsValue = type === "percent" || type === "fixed";
  const isBuyXGetY = type === "buy_x_get_y";
  if (el.promoValueGroup) el.promoValueGroup.hidden = !needsValue;
  if (el.promoValueInput) el.promoValueInput.required = needsValue;
  if (el.promoBuyQtyGroup) el.promoBuyQtyGroup.hidden = !isBuyXGetY;
  if (el.promoGetQtyGroup) el.promoGetQtyGroup.hidden = !isBuyXGetY;
  if (el.promoValueLabelText) {
    el.promoValueLabelText.innerHTML =
      type === "fixed" ? "Số tiền giảm (VND) <b>*</b>" : "Giá trị giảm (%) <b>*</b>";
  }
  if (el.promoValueInput) {
    el.promoValueInput.max = type === "percent" ? "100" : "";
    el.promoValueInput.placeholder = type === "fixed" ? "VD: 50000" : "VD: 10";
  }
}

function onSubmitPromoForm(e) {
  e.preventDefault();
  const form = new FormData(el.promoForm);
  const type = form.get("type");
  const promo = {
    id: promoEditId || uid(),
    name: form.get("name")?.toString().trim(),
    type,
    value: type !== "buy_x_get_y" ? Number(form.get("value") || 0) : 0,
    buyQty: type === "buy_x_get_y" ? Number(form.get("buyQty") || 2) : 0,
    getQty: type === "buy_x_get_y" ? Number(form.get("getQty") || 1) : 0,
    minOrderAmount: Number(form.get("minOrderAmount") || 0),
    startDate: form.get("startDate")?.toString() || "",
    endDate: form.get("endDate")?.toString() || "",
    active: true,
    note: form.get("note")?.toString().trim() || "",
  };
  if (promoEditId) {
    const idx = state.promotions.findIndex((p) => p.id === promoEditId);
    if (idx !== -1) {
      promo.active = state.promotions[idx].active;
      state.promotions[idx] = promo;
    }
  } else {
    state.promotions.push(promo);
  }
  saveState();
  renderPromoList();
  updateOrderPromoSelect();
  cancelEditPromo();
  el.promoForm?.reset();
}

function cancelEditPromo() {
  promoEditId = null;
  if (el.promoSubmitBtn) el.promoSubmitBtn.textContent = "💾 Lưu chương trình";
  if (el.promoCancelBtn) el.promoCancelBtn.hidden = true;
  el.promoForm?.reset();
  onPromoTypeChange();
}

function startEditPromo(id) {
  const promo = state.promotions.find((p) => p.id === id);
  if (!promo || !el.promoForm) return;
  promoEditId = id;
  el.promoForm.querySelector('[name="name"]').value = promo.name;
  el.promoForm.querySelector('[name="type"]').value = promo.type;
  onPromoTypeChange();
  if (promo.type !== "buy_x_get_y") {
    el.promoForm.querySelector('[name="value"]').value = promo.value;
  } else {
    el.promoForm.querySelector('[name="buyQty"]').value = promo.buyQty;
    el.promoForm.querySelector('[name="getQty"]').value = promo.getQty;
  }
  el.promoForm.querySelector('[name="minOrderAmount"]').value = promo.minOrderAmount;
  el.promoForm.querySelector('[name="startDate"]').value = promo.startDate || "";
  el.promoForm.querySelector('[name="endDate"]').value = promo.endDate || "";
  el.promoForm.querySelector('[name="note"]').value = promo.note || "";
  if (el.promoSubmitBtn) el.promoSubmitBtn.textContent = "💾 Cập nhật";
  if (el.promoCancelBtn) el.promoCancelBtn.hidden = false;
  document.getElementById("promoProgramPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function togglePromoActive(id) {
  const promo = state.promotions.find((p) => p.id === id);
  if (!promo) return;
  promo.active = !promo.active;
  saveState();
  renderPromoList();
  updateOrderPromoSelect();
}

function deletePromo(id) {
  if (!confirm("Xóa chương trình khuyến mãi này?")) return;
  state.promotions = state.promotions.filter((p) => p.id !== id);
  saveState();
  renderPromoList();
  updateOrderPromoSelect();
}

function renderPromoList() {
  if (!el.promoList) return;
  const promos = state.promotions;
  if (!promos.length) {
    el.promoList.innerHTML = `<p class="promo-empty">Chưa có chương trình khuyến mãi nào. Tạo chương trình đầu tiên ở trên.</p>`;
    return;
  }
  el.promoList.innerHTML = promos
    .map((promo) => {
      const running = isPromoActive(promo);
      const dateRange =
        promo.startDate || promo.endDate
          ? `${promo.startDate || "…"} → ${promo.endDate || "…"}`
          : "Không giới hạn thời gian";
      const minOrder = promo.minOrderAmount > 0
        ? `Đơn tối thiểu: ${Number(promo.minOrderAmount).toLocaleString("vi-VN")} VND`
        : "Không yêu cầu đơn tối thiểu";
      return `<div class="promo-card${promo.active ? "" : " inactive"}">
        <div class="promo-card-head">
          <span class="promo-card-name">${escapeHtml(promo.name)}</span>
          <span class="promo-type-badge ${promo.type}">${promoTypeLabel(promo.type)}</span>
          ${running ? '<span class="promo-running-badge">Đang chạy</span>' : ""}
        </div>
        <div class="promo-card-meta">
          <span class="promo-card-value">${promoValueDisplay(promo)}</span>
          <span>📅 ${escapeHtml(dateRange)}</span>
          <span>🛒 ${escapeHtml(minOrder)}</span>
          ${promo.note ? `<span>📝 ${escapeHtml(promo.note)}</span>` : ""}
        </div>
        <div class="promo-card-actions">
          <label class="promo-toggle-label">
            <span class="promo-toggle-switch">
              <input type="checkbox" ${promo.active ? "checked" : ""} onchange="togglePromoActive('${promo.id}')" />
              <span class="promo-toggle-slider"></span>
            </span>
            ${promo.active ? "Đang bật" : "Đã tắt"}
          </label>
          <button type="button" class="btn-muted" onclick="startEditPromo('${promo.id}')">✏️ Sửa</button>
          <button type="button" class="btn-muted danger-text" onclick="deletePromo('${promo.id}')">🗑️ Xóa</button>
        </div>
      </div>`;
    })
    .join("");
}

function updateOrderPromoSelect() {
  if (!el.orderPromoSelect) return;
  const current = el.orderPromoSelect.value;
  const active = (state.promotions || []).filter((p) => p.active);
  el.orderPromoSelect.innerHTML =
    `<option value="">Không áp dụng</option>` +
    active.map((p) => `<option value="${p.id}">${escapeHtml(p.name)} (${promoValueDisplay(p)})</option>`).join("");
  if (current && active.find((p) => p.id === current)) {
    el.orderPromoSelect.value = current;
  }
}

function onOrderPromoChange() {
  const id = el.orderPromoSelect?.value;
  if (!id) return;
  const promo = state.promotions.find((p) => p.id === id);
  if (!promo || promo.type !== "percent") return;
  const discountInput = el.orderItemForm?.querySelector('[name="discountPct"]');
  if (discountInput) discountInput.value = promo.value;
}

// ─── Laravel API bootstrap ─────────────────────────────────────────────────
function _laravelLoadAndInit() {
  fetch('/api/state', {
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
      'Accept': 'application/json'
    },
    credentials: 'same-origin'
  })
  .then(function(r) {
    if (r.status === 401) { window.location.href = '/login'; return null; }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  })
  .then(function(data) {
    if (!data) return;
    state.products   = Array.isArray(data.products)   ? data.products   : [];
    state.customers  = Array.isArray(data.customers)  ? data.customers  : [];
    state.orders     = Array.isArray(data.orders)     ? data.orders     : [];
    state.batches    = Array.isArray(data.batches)    ? data.batches    : [];
    state.promotions = Array.isArray(data.promotions) ? data.promotions : [];
    // Sync into localStorage so all existing code that reads it is satisfied
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    init();
  })
  .catch(function(e) {
    console.warn('[API] Could not load state, falling back to localStorage:', e);
    var fallback = loadState();
    Object.assign(state, fallback);
    init();
  });
}
