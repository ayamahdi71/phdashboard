document.addEventListener("DOMContentLoaded", () => {

  // ------------------------- المتغيرات -------------------------
  let pharmaciesData = JSON.parse(localStorage.getItem("pharmaciesData") || "{}");
  let pharmaciesList = JSON.parse(localStorage.getItem("pharmaciesList") || "[]");
  let currentPharmacy = null;
  let myChart, pieChart;

  const revenueBox  = document.getElementById("revenue");
  const expensesBox = document.getElementById("expenses");
  const profitBox   = document.getElementById("profit");

  const addRevenueBtn = document.getElementById("add-revenue-btn");
  const addExpenseBtn = document.getElementById("add-expense-btn");
  const revenuesList = document.getElementById("revenues-list");
  const expensesList = document.getElementById("expenses-list");
  const pharmacySelect = document.getElementById("pharmacy-select");

  const confirmBtn = document.getElementById("confirm-btn");
  const resetBtn   = document.getElementById("reset-btn");
  const backBtn    = document.getElementById("back-to-inputs-btn");
const barCtx = document.getElementById("barChart");
const pieCtx = document.getElementById("pieChart");
  const allPharmaciesBtn = document.getElementById("all-pharmacies-btn");
  const allPharmaciesTableBody = document.querySelector("#all-pharmacies-table tbody");
  const printAllBtn = document.getElementById("printAllBtn");
  const searchInput = document.getElementById("searchAll");

  const tabs = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');
  

  // ------------------------- تفعيل المدخلات افتراضياً -------------------------
  function activateTab(tabName){
    tabs.forEach(t => t.classList.remove('active'));
    contents.forEach(c => c.classList.add('d-none'));

    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.remove('d-none');
     window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
  }

  activateTab("inputs"); // المدخلات افتراضي عند refresh

  // ------------------------- التابات -------------------------
  tabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));
  });

  // ------------------------- تغيير الصيدلية -------------------------
  pharmacySelect.addEventListener("change", () => {
    currentPharmacy = pharmacySelect.value;
    loadPharmacyData();
  });

  // ------------------------- تحميل البيانات -------------------------
  function loadPharmacyData() {
    if (!currentPharmacy) return;

    const data = pharmaciesData[currentPharmacy] || { revenues: [], expenses: [] };

    revenuesList.innerHTML = "";
    expensesList.innerHTML = "";

    const basicRevenues = ["إيراد نقدي", "إيراد آجل"];
    const basicExpenses = ["الإيجار", "الرواتب"];

    basicRevenues.forEach((label, i) => addRevenueInput(label, data.revenues[i] || 0));
    basicExpenses.forEach((label, i) => addExpenseInput(label, data.expenses[i] || 0));

    updateAll();
  }

  // ------------------------- إضافة إيراد -------------------------
  function addRevenueInput(label, value = 0) {
    const div = document.createElement("div");
    div.className = "input-group mb-2";
    div.innerHTML = `
      <span class="input-label">${label}</span>
      <input type="number" class="form-control revenue-input" value="${value}">
      <span class="input-group-text">ريال</span>
      <button class="btn btn-danger btn-sm remove-item">❌</button>
    `;
    revenuesList.appendChild(div);

    div.querySelector("input").addEventListener("input", updateAll);
    div.querySelector(".remove-item").addEventListener("click", () => { div.remove(); updateAll(); });
  }

  // ------------------------- إضافة مصروف -------------------------
  function addExpenseInput(label, value = 0) {
    const div = document.createElement("div");
    div.className = "input-group mb-2";
    div.innerHTML = `
      <span class="input-label">${label}</span>
      <input type="number" class="form-control expense-input" value="${value}">
      <span class="input-group-text">ريال</span>
      <button class="btn btn-danger btn-sm remove-item">❌</button>
    `;
    expensesList.appendChild(div);

    div.querySelector("input").addEventListener("input", updateAll);
    div.querySelector(".remove-item").addEventListener("click", () => { div.remove(); updateAll(); });
  }

  // ------------------------- أزرار الإضافة -------------------------
  addRevenueBtn.addEventListener("click", () => {
    const name = prompt("ادخل اسم بند الإيراد الجديد:");
    if (!name) return;
    addRevenueInput(name, 0);
  });

  addExpenseBtn.addEventListener("click", () => {
    const name = prompt("ادخل اسم بند المصروف الجديد:");
    if (!name) return;
    addExpenseInput(name, 0);
  });

  // ------------------------- التحديث والحساب -------------------------
  function updateAll() {
    const revenues = Array.from(revenuesList.querySelectorAll(".revenue-input")).map(i => Number(i.value) || 0);
    const expenses = Array.from(expensesList.querySelectorAll(".expense-input")).map(i => Number(i.value) || 0);

    const totalRevenue = revenues.reduce((a, b) => a + b, 0);
    const totalExpenses = expenses.reduce((a, b) => a + b, 0);
    const profit = totalRevenue - totalExpenses;

    revenueBox.innerText = totalRevenue.toLocaleString("ar-EG") + " ريال";
    expensesBox.innerText = totalExpenses.toLocaleString("ar-EG") + " ريال";
    profitBox.innerText = profit.toLocaleString("ar-EG") + " ريال";
    document.getElementById("break-even").innerText = totalExpenses.toLocaleString("ar-EG") + " ريال";

    updateKPIs(totalRevenue, totalExpenses, profit);
    updateCharts(totalRevenue, totalExpenses, profit);

    // حفظ البيانات
    if (currentPharmacy) {
      pharmaciesData[currentPharmacy] = { revenues, expenses };
      localStorage.setItem("pharmaciesData", JSON.stringify(pharmaciesData));
    }
    const alertBox = document.getElementById("alertBox");
    if(totalExpenses > totalRevenue || profit < 0){
        alertBox.classList.remove("d-none"); // تظهر
    } else {
        alertBox.classList.add("d-none"); // تختفي
    }
        updateCharts(totalRevenue,totalExpenses,profit);

  }

  // ------------------------- مؤشرات الأداء -------------------------
  function updateKPIs(revenue, expenses, profit) {
    const profitMargin = revenue ? ((profit / revenue) * 100).toFixed(2) : 0;
    const expenseRatio = revenue ? ((expenses / revenue) * 100).toFixed(2) : 0;

    document.getElementById("profit-margin").innerText = profitMargin + "%";
    document.getElementById("expense-ratio").innerText = expenseRatio + "%";
    document.getElementById("recurring-revenue").innerText = "50%";
    document.getElementById("revenue-growth").innerText = "10%";
  }

  // ------------------------- الرسوم البيانية -------------------------
  function updateCharts(revenue, expenses, profit) {
    const barCtx = document.getElementById("barChart");
    const pieCtx = document.getElementById("pieChart");

    if (!myChart) {
      myChart = new Chart(barCtx, {
        type: "bar",
        data: { labels: ["الإيرادات","المصروفات","صافي الربح"], datasets:[{data:[revenue,expenses,profit],backgroundColor:["#198754","#dc3545","#0d6efd"]}] },
        options:{ responsive:true, maintainAspectRatio:false }
      });
    } else { myChart.data.datasets[0].data = [revenue,expenses,profit]; myChart.update(); }

    if (!pieChart) {
      pieChart = new Chart(pieCtx, {
        type: "pie",
        data: { labels: ["الإيرادات","المصروفات","صافي الربح"], datasets:[{data:[revenue,expenses,profit],backgroundColor:["#198754","#dc3545","#0d6efd"]}] },
        options:{ responsive:true, maintainAspectRatio:false }
      });
    } else { pieChart.data.datasets[0].data = [revenue,expenses,profit]; pieChart.update(); }
  }

  // ------------------------- أزرار التصفح -------------------------
  backBtn.addEventListener("click", ()=>activateTab("inputs"));
  confirmBtn.addEventListener("click", ()=>activateTab("analysis"));

  // ------------------------- زر المسح -------------------------
  resetBtn.addEventListener("click", () => {
    if (!confirm("هل تريد مسح جميع البيانات لهذه الصيدلية؟")) return;

    revenuesList.innerHTML = "";
    expensesList.innerHTML = "";

    if (currentPharmacy) {
      delete pharmaciesData[currentPharmacy];
      localStorage.setItem("pharmaciesData", JSON.stringify(pharmaciesData));
    }

    revenueBox.innerText = "0 ريال";
    expensesBox.innerText = "0 ريال";
    profitBox.innerText = "0 ريال";
    document.getElementById("break-even").innerText = "0 ريال";

    if (myChart) myChart.data.datasets[0].data=[0,0,0],myChart.update();
    if (pieChart) pieChart.data.datasets[0].data=[0,0,0],pieChart.update();

    updateKPIs(0,0,0);
  });

  // ------------------------- عرض جميع الصيدليات -------------------------
  allPharmaciesBtn.addEventListener("click", ()=>{
    allPharmaciesTableBody.innerHTML="";
    for(let key in pharmaciesData){
      const data = pharmaciesData[key];
      const totalRevenue = data.revenues.reduce((a,b)=>a+b,0);
      const totalExpenses = data.expenses.reduce((a,b)=>a+b,0);
      const profit = totalRevenue - totalExpenses;

      const row = document.createElement("tr");
      row.innerHTML=`
        <td>${pharmacySelect.querySelector(`option[value="${key}"]`)?.innerText||key}</td>
        <td>${totalRevenue.toLocaleString("ar-EG")} ريال</td>
        <td>${totalExpenses.toLocaleString("ar-EG")} ريال</td>
        <td>${profit.toLocaleString("ar-EG")} ريال</td>
      `;
      allPharmaciesTableBody.appendChild(row);
    }

    new bootstrap.Modal(document.getElementById('allPharmaciesModal')).show();
  });

  // ------------------------- الطباعة -------------------------
  printAllBtn.addEventListener("click", ()=>{
    const printContent = document.getElementById("all-pharmacies-table").outerHTML;
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    location.reload();
  });

  // ------------------------- البحث في جميع الصيدليات -------------------------
  searchInput.addEventListener("input", ()=>{
    const filter = searchInput.value.toLowerCase();
    Array.from(allPharmaciesTableBody.querySelectorAll("tr")).forEach(row=>{
      const text = row.cells[0].innerText.toLowerCase();
      row.style.display = text.includes(filter)?"":"none";
    });
  });
const alertBox = document.getElementById("alertBox");
if (profit < 0 || expenses > revenue) {
  alertBox.classList.remove("d-none");
} else {
  alertBox.classList.add("d-none");
}

});
