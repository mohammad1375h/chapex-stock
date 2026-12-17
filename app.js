
const openBtn = document.getElementById("openProductForm");
const closeBtn = document.getElementById("closeProductForm");
const productForm = document.getElementById("productForm");
const saveBtn = document.getElementById("saveProduct");
const productsList = document.getElementById("productsList");

const openPurchaseBtn = document.getElementById("openPurchaseForm");
const closePurchaseBtn = document.getElementById("closePurchaseForm");
const purchaseForm = document.getElementById("purchaseForm");
const savePurchaseBtn = document.getElementById("savePurchase");
const purchaseProduct = document.getElementById("purchaseProduct");

const openIssueBtn = document.getElementById("openIssueForm");
const closeIssueBtn = document.getElementById("closeIssueForm");
const issueForm = document.getElementById("issueForm");
const saveIssueBtn = document.getElementById("saveIssue");
const issueProduct = document.getElementById("issueProduct");

let products = JSON.parse(localStorage.getItem("chapexProducts") || "[]");
let purchases = JSON.parse(localStorage.getItem("chapexPurchases") || "[]");
let issues = JSON.parse(localStorage.getItem("chapexIssues") || "[]");

// حذف یک‌باره خرید اشتباه 5 رول بنر عرض 100
if (!localStorage.getItem("chapex_fix_banner100_purchase5")) {
  const product100 = products.find(p =>
    p.name === "بنر ایرانی عرض 100"
  );

  if (product100) {
    const index = purchases.findIndex(p =>
      Number(p.productId) === Number(product100.id) &&
      Number(p.quantity) === 5
    );

    if (index !== -1) {
      purchases.splice(index, 1);
    }
  }

  localStorage.setItem("chapex_fix_banner100_purchase5", "done");
}

// ذخیره اطلاعات
function saveData() {
  localStorage.setItem("chapexProducts", JSON.stringify(products));
  localStorage.setItem("chapexPurchases", JSON.stringify(purchases));
  localStorage.setItem("chapexIssues", JSON.stringify(issues));

  updateDashboard();
  renderReport();
}

// محاسبه موجودی هر کالا
function getStock(productId) {
  return purchases
    .filter(p => Number(p.productId) === Number(productId))
    .reduce(
      (sum, p) => sum + Number(p.remainingQuantity ?? p.quantity),
      0
    );
}

// به‌روزرسانی آمار بالای صفحه
function updateDashboard() {
  const totalProducts = document.getElementById("totalProducts");
  const totalStock = document.getElementById("totalStock");
  const lowStockCount = document.getElementById("lowStockCount");

  if (totalProducts) {
    totalProducts.textContent = products.length;
  }

  const stockSum = products.reduce(
    (sum, product) => sum + getStock(product.id),
    0
  );

  if (totalStock) {
    totalStock.textContent = stockSum;
  }

  const lowCount = products.filter(
    product => getStock(product.id) <= Number(product.minStock)
  ).length;

  if (lowStockCount) {
    lowStockCount.textContent = lowCount;
  }
}

// به‌روزرسانی گزینه‌های خرید
function updatePurchaseOptions() {
  if (!purchaseProduct) return;

  purchaseProduct.innerHTML = "";

  products.forEach(product => {
    const option = document.createElement("option");
    option.value = product.id;
    option.textContent = product.name;
    purchaseProduct.appendChild(option);
  });
}

// به‌روزرسانی گزینه‌های خروج
function updateIssueOptions() {
  if (!issueProduct) return;

  issueProduct.innerHTML = "";

  products.forEach(product => {
    const option = document.createElement("option");
    option.value = product.id;

    option.textContent =
      product.name + " - موجودی: " +
      getStock(product.id) + " " + product.unit;

    issueProduct.appendChild(option);
  });
}

// باز کردن فرم خرید برای یک کالای مشخص
function openPurchaseForProduct(productId) {
  updatePurchaseOptions();

  if (!purchaseForm || !purchaseProduct) return;

  purchaseProduct.value = String(productId);
  purchaseForm.style.display = "block";

  const quantityInput = document.getElementById("purchaseQuantity");

  if (quantityInput) {
    quantityInput.focus();
  }
}
// باز کردن فرم کسر موجودی برای یک کالای مشخص
function openIssueForProduct(productId) {
  updateIssueOptions();

  if (!issueForm || !issueProduct) return;

  issueProduct.value = String(productId);
  issueForm.style.display = "block";

  const quantityInput = document.getElementById("issueQuantity");

  if (quantityInput) {
    quantityInput.focus();
  }
}
// حذف کالای اشتباهی
function deleteProduct(productId) {
  const hasPurchase = purchases.some(
    p => Number(p.productId) === Number(productId)
  );

  const hasIssue = issues.some(
    i => Number(i.productId) === Number(productId)
  );

  if (hasPurchase || hasIssue) {
    alert("این کالا سابقه خرید یا خروج دارد و برای حفظ سوابق انبار قابل حذف نیست.");
    return;
  }

  const product = products.find(
    p => Number(p.id) === Number(productId)
  );

  if (!product) return;

  const confirmed = confirm(
    "آیا مطمئن هستید می‌خواهید کالای «" + product.name + "» را حذف کنید؟"
  );

  if (!confirmed) return;

  products = products.filter(
    p => Number(p.id) !== Number(productId)
  );

  saveData();
  renderProducts();
  updatePurchaseOptions();
  updateIssueOptions();

  alert("کالا با موفقیت حذف شد.");
}

// نمایش کالاها به صورت گروه‌بندی‌شده
function renderProducts() {
  updateDashboard();
  renderLowStock();

  if (!productsList) return;

  productsList.innerHTML = "";

  if (products.length === 0) {
    productsList.textContent = "هنوز کالایی ثبت نشده است.";
    return;
  }

  const groups = {};

  products.forEach(product => {
    const category = product.category || "سایر کالاها";

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(product);
  });

  Object.keys(groups).sort().forEach(category => {
    const section = document.createElement("details");

    section.style.cssText =
      "margin:12px 0;border:1px solid #EBE8F0;border-radius:12px;background:white;overflow:hidden;";

    const header = document.createElement("summary");

    header.textContent =
      (category === "بنر" ? "بنر ایرانی" : category) +
      " (" + groups[category].length + " کالا)";

    header.style.cssText =
      "padding:16px;background:#F3F1F7;color:#6546A5;font-weight:bold;cursor:pointer;";

    section.appendChild(header);

    const content = document.createElement("div");
    content.style.cssText = "padding:10px;";

    groups[category].forEach(product => {
      const item = document.createElement("div");

      item.style.cssText =
        "padding:15px;margin:10px 0;border:1px solid #EBE8F0;border-radius:10px;background:#F9F8FB;";

      const title = document.createElement("h3");
      title.textContent = product.name;

      const details = document.createElement("p");

      details.textContent =
        "دسته‌بندی: " + product.category +
        " | مشخصات: " + (product.description || "ندارد") +
        " | موجودی: " + getStock(product.id) + " " + product.unit +
        " | حداقل موجودی: " + product.minStock;

      const editButton = document.createElement("button");

      editButton.textContent = "ویرایش نام کالا";

      editButton.style.cssText =
        "padding:8px 15px;background:#6546A5;color:white;border:none;border-radius:8px;cursor:pointer;margin-top:10px;";

      editButton.addEventListener("click", function() {
        const newName = prompt(
          "نام صحیح کالا را وارد کنید:",
          product.name
        );

        if (newName === null) return;

        const cleanName = newName.trim();

        if (cleanName === "") {
          alert("نام کالا نمی‌تواند خالی باشد.");
          return;
        }

        product.name = cleanName;

        saveData();
        renderProducts();
        updatePurchaseOptions();
        updateIssueOptions();

        alert("نام کالا با موفقیت اصلاح شد.");
      });
// دکمه حذف کالا
const deleteButton = document.createElement("button");

deleteButton.textContent = "🗑️ حذف کالا";

deleteButton.style.cssText =
  "padding:8px 15px;background:#dc3545;color:white;border:none;border-radius:8px;cursor:pointer;margin-top:10px;margin-right:8px;";

deleteButton.addEventListener("click", function() {
  deleteProduct(product.id);
});
      // دکمه ثبت خرید برای همین کالا
      const buyButton = document.createElement("button");

      buyButton.textContent = "📥 ثبت خرید";

      buyButton.style.cssText =
        "padding:8px 15px;background:#198754;color:white;border:none;border-radius:8px;cursor:pointer;margin-top:10px;margin-right:8px;";

      buyButton.addEventListener("click", function() {
        openPurchaseForProduct(product.id);
      });
// دکمه کسر موجودی
const issueButton = document.createElement("button");

issueButton.textContent = "📤 کسر موجودی";

issueButton.style.cssText =
  "padding:8px 15px;background:#2878B8;color:white;border:none;border-radius:8px;cursor:pointer;margin-top:10px;margin-right:8px;";

issueButton.addEventListener("click", function() {
  openIssueForProduct(product.id);
});
      item.appendChild(title);
      item.appendChild(details);
      item.appendChild(editButton);
item.appendChild(buyButton);
item.appendChild(issueButton);
item.appendChild(deleteButton);

      content.appendChild(item);
    });

    section.appendChild(content);
    productsList.appendChild(section);
  });
}

// باز کردن فرم ثبت کالا
if (openBtn && productForm) {
  openBtn.addEventListener("click", () => {
    productForm.style.display = "block";
  });
}

// بستن فرم ثبت کالا
if (closeBtn && productForm) {
  closeBtn.addEventListener("click", () => {
    productForm.style.display = "none";
  });
}

// ثبت کالای جدید
if (saveBtn) {
  saveBtn.addEventListener("click", () => {
    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("productCategory").value.trim();
    const description = document.getElementById("productDescription").value.trim();
    const unit = document.getElementById("productUnit").value;
    const minStock = Number(document.getElementById("productMinStock").value);

    if (!name || !category) {
      alert("نام کالا و دسته‌بندی را وارد کنید.");
      return;
    }

    if (!Number.isInteger(minStock) || minStock < 0) {
      alert("حداقل موجودی معتبر نیست.");
      return;
    }

    products.push({
      id: Date.now(),
      name,
      category,
      description,
      unit,
      minStock
    });

    saveData();
    renderProducts();
    updatePurchaseOptions();
    updateIssueOptions();

    alert("کالا با موفقیت ثبت شد.");

    document.getElementById("productName").value = "";
    document.getElementById("productCategory").value = "";
    document.getElementById("productDescription").value = "";
    document.getElementById("productMinStock").value = "3";

    productForm.style.display = "none";
  });
}

// باز کردن فرم خرید عمومی
if (openPurchaseBtn && purchaseForm) {
  openPurchaseBtn.addEventListener("click", () => {
    updatePurchaseOptions();

    if (products.length === 0) {
      alert("ابتدا باید یک کالا ثبت کنید.");
      return;
    }

    purchaseForm.style.display = "block";
  });
}

// بستن فرم خرید
if (closePurchaseBtn && purchaseForm) {
  closePurchaseBtn.addEventListener("click", () => {
    purchaseForm.style.display = "none";
  });
}

// ثبت خرید
if (savePurchaseBtn) {
  savePurchaseBtn.addEventListener("click", () => {
    const productId = Number(purchaseProduct.value);
    const quantity = Number(document.getElementById("purchaseQuantity").value);
    const supplier = document.getElementById("purchaseSupplier").value.trim();
    const unitCost = Number(document.getElementById("purchaseUnitCost").value);

    if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
      alert("کالا و تعداد خرید معتبر را وارد کنید.");
      return;
    }

    if (!Number.isFinite(unitCost) || unitCost < 0) {
      alert("قیمت خرید معتبر نیست.");
      return;
    }

    purchases.push({
      id: Date.now(),
      productId,
      quantity,
      remainingQuantity: quantity,
      supplier,
      unitCost,
      date: new Date().toISOString()
    });

    saveData();
    renderProducts();
    updateIssueOptions();

    alert("خرید با موفقیت ثبت شد.");

    document.getElementById("purchaseQuantity").value = "";
    document.getElementById("purchaseSupplier").value = "";
    document.getElementById("purchaseUnitCost").value = "";

    purchaseForm.style.display = "none";
  });
}

// باز کردن فرم خروج
if (openIssueBtn && issueForm) {
  openIssueBtn.addEventListener("click", () => {
    updateIssueOptions();

    if (products.length === 0) {
      alert("ابتدا باید یک کالا ثبت کنید.");
      return;
    }

    issueForm.style.display = "block";
  });
}

// بستن فرم خروج
if (closeIssueBtn && issueForm) {
  closeIssueBtn.addEventListener("click", () => {
    issueForm.style.display = "none";
  });
}

// ثبت خروج با روش FIFO
if (saveIssueBtn) {
  saveIssueBtn.addEventListener("click", () => {
    const productId = Number(issueProduct.value);
    const quantity = Number(document.getElementById("issueQuantity").value);
    const employee = document.getElementById("issueEmployee").value.trim();
    const description = document.getElementById("issueDescription").value.trim();

    const product = products.find(p => Number(p.id) === productId);

    if (!product) {
      alert("کالای انتخاب‌شده معتبر نیست.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0 || !employee) {
      alert("تعداد خروج و نام کارمند را درست وارد کنید.");
      return;
    }

    const availableStock = getStock(productId);

    if (quantity > availableStock) {
      alert("موجودی کافی نیست. موجودی فعلی: " + availableStock);
      return;
    }

    let remainingToIssue = quantity;

    const batches = purchases
      .filter(p => Number(p.productId) === productId)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    for (const batch of batches) {
      if (remainingToIssue <= 0) break;

      const batchRemaining = Number(batch.remainingQuantity ?? batch.quantity);
      const taken = Math.min(batchRemaining, remainingToIssue);

      batch.remainingQuantity = batchRemaining - taken;
      remainingToIssue -= taken;
    }

    issues.push({
      id: Date.now(),
      productId,
      quantity,
      employee,
      description,
      date: new Date().toISOString()
    });

    saveData();
    renderProducts();
    updateIssueOptions();

    alert("خروج کالا با موفقیت ثبت شد.");

    document.getElementById("issueQuantity").value = "";
    document.getElementById("issueEmployee").value = "";
    document.getElementById("issueDescription").value = "";

    issueForm.style.display = "none";
  });
}

// هشدار کمبود موجودی
function renderLowStock() {
  const lowStockList = document.getElementById("lowStockList");

  if (!lowStockList) return;

  lowStockList.innerHTML = "";

  const lowProducts = products.filter(product =>
    getStock(product.id) <= Number(product.minStock)
  );

  if (lowProducts.length === 0) {
    lowStockList.textContent = "موجودی همه کالاها مناسب است.";
    return;
  }

  const groups = {};

  lowProducts.forEach(product => {
    const category = product.category || "سایر کالاها";

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(product);
  });

  Object.keys(groups).sort().forEach(category => {
    const section = document.createElement("details");

    section.style.cssText =
      "margin:10px 0;border:1px solid #EBE8F0;border-radius:12px;overflow:hidden;background:white;";

    const header = document.createElement("summary");

    header.textContent =
      (category === "بنر" ? "🖨️ بنر ایرانی" : category) +
      " (" + groups[category].length + " کالا)";

    header.style.cssText =
      "padding:15px;background:#FFF4E5;color:#805A19;font-weight:bold;cursor:pointer;";

    section.appendChild(header);

    const content = document.createElement("div");
    content.style.cssText = "padding:10px;";

    groups[category].forEach(product => {
      const item = document.createElement("div");

      item.style.cssText =
        "padding:13px;margin:8px 0;background:#FFF9F0;border:1px solid #F0D8AE;border-radius:9px;";

      const title = document.createElement("strong");
      title.textContent = "⚠️ " + product.name;

      const details = document.createElement("p");

      details.textContent =
        "موجودی فعلی: " + getStock(product.id) + " " + product.unit +
        " | حداقل موجودی: " + product.minStock + " " + product.unit;

      item.appendChild(title);
      item.appendChild(details);
      content.appendChild(item);
    });

    section.appendChild(content);
    lowStockList.appendChild(section);
  });
}

// گزارش گردش انبار
function renderReport() {
  const reportList = document.getElementById("reportList");
  const reportSummary = document.getElementById("reportSummary");

  if (!reportList || !reportSummary) return;

  const totalPurchases = purchases.reduce(
    (sum, p) => sum + Number(p.quantity), 0
  );

  const totalIssues = issues.reduce(
    (sum, i) => sum + Number(i.quantity), 0
  );

  reportSummary.textContent =
    "تعداد خرید: " + purchases.length +
    " | مجموع خرید: " + totalPurchases +
    " | تعداد خروج: " + issues.length +
    " | مجموع خروج: " + totalIssues;

  const activities = [
    ...purchases.map(p => ({ ...p, type: "خرید" })),
    ...issues.map(i => ({ ...i, type: "خروج" }))
  ];

  activities.sort((a, b) => new Date(b.date) - new Date(a.date));

  const searchInput = document.getElementById("reportSearch");
  const typeInput = document.getElementById("reportType");
  const startInput = document.getElementById("reportStartDate");
  const endInput = document.getElementById("reportEndDate");

  const searchValue = searchInput ? searchInput.value.trim() : "";
  const typeValue = typeInput ? typeInput.value : "all";
  const startDate = startInput ? startInput.value : "";
  const endDate = endInput ? endInput.value : "";

  const filtered = activities.filter(activity => {
    const product = products.find(
      p => Number(p.id) === Number(activity.productId)
    );

    const productName = product ? product.name : "کالای حذف‌شده";
    const activityDate = activity.date.slice(0, 10);

    return productName.includes(searchValue) &&
      (typeValue === "all" || activity.type === typeValue) &&
      (!startDate || activityDate >= startDate) &&
      (!endDate || activityDate <= endDate);
  });

  reportList.innerHTML = "";

  if (filtered.length === 0) {
    reportList.textContent = "گزارشی برای نمایش وجود ندارد.";
    return;
  }

  const groups = [
    { type: "خرید", title: "🛒 گزارش خریدها" },
    { type: "خروج", title: "📤 گزارش خروج کالا" }
  ];

  groups.forEach(group => {
    const records = filtered.filter(a => a.type === group.type);

    if (records.length === 0) return;

    const section = document.createElement("details");

    section.style.cssText =
      "margin:12px 0;border:1px solid #EBE8F0;border-radius:12px;background:white;overflow:hidden;";

    const header = document.createElement("summary");
    header.textContent = group.title + " (" + records.length + " مورد)";

    header.style.cssText =
      "padding:16px;background:#F3F1F7;color:#6546A5;font-weight:bold;cursor:pointer;";

    section.appendChild(header);

    const content = document.createElement("div");
    content.style.cssText = "padding:10px;";

    records.forEach(activity => {
      const product = products.find(
        p => Number(p.id) === Number(activity.productId)
      );

      const item = document.createElement("div");

      item.style.cssText =
        "padding:15px;margin:10px 0;background:#F9F8FB;border-radius:10px;border:1px solid #EBE8F0;";

      const title = document.createElement("strong");
      title.textContent = product ? product.name : "کالای حذف‌شده";

      const details = document.createElement("p");

      details.textContent =
        "تعداد: " + activity.quantity +
        (activity.type === "خروج"
          ? " | تحویل‌گیرنده: " + activity.employee
          : " | تأمین‌کننده: " + (activity.supplier || "ثبت نشده")) +
        " | تاریخ: " + new Date(activity.date).toLocaleString("fa-IR");

      item.appendChild(title);
      item.appendChild(details);
      content.appendChild(item);
    });

    section.appendChild(content);
    reportList.appendChild(section);
  });
}

// فیلترهای گزارش
const reportSearch = document.getElementById("reportSearch");
const reportType = document.getElementById("reportType");
const reportStartDate = document.getElementById("reportStartDate");
const reportEndDate = document.getElementById("reportEndDate");
const clearReportFilters = document.getElementById("clearReportFilters");

if (reportSearch) {
  reportSearch.addEventListener("input", renderReport);
}

if (reportType) {
  reportType.addEventListener("change", renderReport);
}

if (reportStartDate) {
  reportStartDate.addEventListener("change", renderReport);
}

if (reportEndDate) {
  reportEndDate.addEventListener("change", renderReport);
}

if (clearReportFilters) {
  clearReportFilters.addEventListener("click", function() {
    if (reportSearch) reportSearch.value = "";
    if (reportType) reportType.value = "all";
    if (reportStartDate) reportStartDate.value = "";
    if (reportEndDate) reportEndDate.value = "";

    renderReport();
  });
}

// اضافه کردن عرض‌های بنر ایرانی، بدون تکرار
const bannerWidths = [100, 120, 150, 165, 200, 220, 250, 265, 280, 300, 320];

bannerWidths.forEach(width => {
  const name = "بنر ایرانی عرض " + width;

  const exists = products.some(product => product.name === name);

  if (!exists) {
    products.push({
      id: Date.now() + width,
      name: name,
      category: "بنر",
      description: "عرض " + width + " سانتی‌متر",
      unit: "رول",
      minStock: 3
    });
  }
});

// انتقال مش و استیکر به دسته وینیل
products.forEach(product => {
  const name = (product.name || "").trim();

  if (name.includes("مش") || name.includes("استیکر")) {
    product.category = "وینیل";
  }
});

// انتقال رنگ مشکی HLP به دسته جوهر
products.forEach(product => {
  const name = (product.name || "").trim().toLowerCase();

  if (name.includes("رنگ مشکی") && name.includes("hlp")) {
    product.category = "جوهر";
  }
});

// حذف تکراری بنر 320 فقط در صورت نداشتن سابقه خرید و خروج
const duplicate320Products = products.filter(product =>
  product.name === "بنر ایرانی عرض 320"
);

if (duplicate320Products.length > 1) {
  const productsWithHistory = duplicate320Products.filter(product => {
    return purchases.some(p => Number(p.productId) === Number(product.id)) ||
      issues.some(i => Number(i.productId) === Number(product.id));
  });

  if (productsWithHistory.length === 1) {
    const keepId = productsWithHistory[0].id;

    products = products.filter(product =>
      product.name !== "بنر ایرانی عرض 320" ||
      Number(product.id) === Number(keepId)
    );
  } else if (productsWithHistory.length === 0) {
    const keepId = duplicate320Products[0].id;

    products = products.filter(product =>
      product.name !== "بنر ایرانی عرض 320" ||
      Number(product.id) === Number(keepId)
    );
  } else {
    alert("چند کالای عرض 320 سابقه خرید یا خروج دارند؛ برای حفظ سوابق حذف نشدند.");
  }
}

// بارگذاری اولیه
saveData();
renderProducts();
updatePurchaseOptions();
updateIssueOptions();
renderLowStock();
renderReport();
updateDashboard();

// دکمه تهیه نسخه پشتیبان
const backupButton = document.createElement("button");

backupButton.textContent = "📥 دریافت نسخه پشتیبان انبار";

backupButton.style.cssText = `
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 9999;
  padding: 14px 18px;
  background: #6546A5;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
`;

backupButton.addEventListener("click", function() {
  const backup = {
    products: products,
    purchases: purchases,
    issues: issues,
    backupDate: new Date().toISOString()
  };

  const file = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "CHAPEX-STOCK-BACKUP.json";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  alert(
    "نسخه پشتیبان آماده شد.\n" +
    "تعداد کالاها: " + products.length + "\n" +
    "تعداد خریدها: " + purchases.length + "\n" +
    "تعداد خروج‌ها: " + issues.length
  );
});

document.body.appendChild(backupButton);
