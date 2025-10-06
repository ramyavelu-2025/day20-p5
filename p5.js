// -------------------- ELEMENTS --------------------
const expenseForm = document.getElementById('expenseForm');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const notesInput = document.getElementById('notes');
const expenseList = document.getElementById('expenseList');
const totalExpense = document.getElementById('totalExpense');
const filterCategory = document.getElementById('filterCategory');
const filterDate = document.getElementById('filterDate');

// -------------------- DATA --------------------
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let filter = JSON.parse(sessionStorage.getItem('filter')) || { category: "All", date: "" };

// Apply saved filters
filterCategory.value = filter.category;
filterDate.value = filter.date;

// -------------------- FUNCTIONS --------------------
function renderExpenses() {
  let filteredExpenses = expenses;

  if (filter.category !== "All") {
    filteredExpenses = filteredExpenses.filter(e => e.category === filter.category);
  }
  if (filter.date) {
    filteredExpenses = filteredExpenses.filter(e => e.date === filter.date);
  }

  if (filteredExpenses.length === 0) {
    expenseList.innerHTML = "No expenses yet.";
    totalExpense.textContent = "Total: ₹0";
    return;
  }

  let total = 0;
  expenseList.innerHTML = filteredExpenses.map(e => {
    total += Number(e.amount);
    return `
      <div class="expense-item" data-id="${e.id}">
        <div class="expense-info">
          <strong>₹${e.amount}</strong> — ${e.category} <br>
          <small>${e.date}</small> | ${e.notes || "No notes"}
        </div>
        <div class="actions">
          <button class="edit-btn">✏️</button>
          <button class="delete-btn">🗑️</button>
        </div>
      </div>
    `;
  }).join('');

  totalExpense.textContent = `Total: ₹${total}`;
}

function saveData() {
  localStorage.setItem('expenses', JSON.stringify(expenses));
}

function saveFilter() {
  sessionStorage.setItem('filter', JSON.stringify(filter));
}

// -------------------- EVENT: FORM SUBMIT --------------------
expenseForm.addEventListener('submit', e => {
  e.preventDefault();
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;
  const notes = notesInput.value.trim();

  if (isNaN(amount) || amount <= 0) {
    alert("Enter a valid amount.");
    return;
  }
  if (!category) {
    alert("Select a category.");
    return;
  }

  const expense = {
    id: Date.now(),
    amount,
    category,
    date,
    notes
  };
  expenses.push(expense);
  saveData();
  renderExpenses();
  expenseForm.reset();
});

// -------------------- EVENT: INPUT (LIVE TOTAL UPDATE) --------------------
amountInput.addEventListener('input', () => {
  const currentTotal = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  totalExpense.textContent = `Total: ₹${currentTotal + (Number(amountInput.value) || 0)}`;
});

// -------------------- EVENT: KEYDOWN (ENTER to SUBMIT) --------------------
expenseForm.addEventListener('keydown', e => {
  if (e.key === "Enter") {
    e.preventDefault();
    expenseForm.dispatchEvent(new Event('submit'));
  }
});

// -------------------- EVENT: FILTERS CHANGE --------------------
filterCategory.addEventListener('change', () => {
  filter.category = filterCategory.value;
  saveFilter();
  renderExpenses();
});
filterDate.addEventListener('change', () => {
  filter.date = filterDate.value;
  saveFilter();
  renderExpenses();
});

// -------------------- EVENT DELEGATION: EDIT / DELETE --------------------
expenseList.addEventListener('click', e => {
  const item = e.target.closest('.expense-item');
  if (!item) return;
  const id = item.dataset.id;
  const expense = expenses.find(e => e.id == id);

  // DELETE
  if (e.target.classList.contains('delete-btn')) {
    expenses = expenses.filter(e => e.id != id);
    saveData();
    renderExpenses();
  }

  // EDIT (INLINE)
  if (e.target.classList.contains('edit-btn')) {
    const infoDiv = item.querySelector('.expense-info');
    infoDiv.innerHTML = `
      <input type="number" value="${expense.amount}" class="edit-amount">
      <select class="edit-category">
        <option ${expense.category === "Food" ? "selected" : ""}>Food</option>
        <option ${expense.category === "Transport" ? "selected" : ""}>Transport</option>
        <option ${expense.category === "Shopping" ? "selected" : ""}>Shopping</option>
        <option ${expense.category === "Bills" ? "selected" : ""}>Bills</option>
        <option ${expense.category === "Other" ? "selected" : ""}>Other</option>
      </select>
      <input type="date" value="${expense.date}" class="edit-date">
      <input type="text" value="${expense.notes || ""}" class="edit-notes">
      <button class="btn save-btn">💾 Save</button>
    `;
  }

  // SAVE EDIT
  if (e.target.classList.contains('save-btn')) {
    const newAmount = item.querySelector('.edit-amount').value;
    const newCategory = item.querySelector('.edit-category').value;
    const newDate = item.querySelector('.edit-date').value;
    const newNotes = item.querySelector('.edit-notes').value;

    if (isNaN(newAmount) || newAmount <= 0) {
      alert("Enter valid amount.");
      return;
    }
    expense.amount = Number(newAmount);
    expense.category = newCategory;
    expense.date = newDate;
    expense.notes = newNotes;

    saveData();
    renderExpenses();
  }
});

// -------------------- INITIAL RENDER --------------------
renderExpenses();