document.addEventListener('DOMContentLoaded', () => {
  const expenseForm = document.getElementById('expense-form');
  const expenseNameInput = document.getElementById('expense-name');
  const expenseAmountInput = document.getElementById('expense-amount');
  const expenseDateInput = document.getElementById('expense-date');
  const expenseList = document.getElementById('expense-list');
  const totalAmountDisplay = document.getElementById('total-amount');
  const clearAllBtn = document.getElementById('clear-all');

  // Set default date to today
  expenseDateInput.valueAsDate = new Date();

  // array for storing expenses
  let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
  let totalAmount = calculateTotal();

  // Initial render
  renderExpenses();
  upadateTotal();

  expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = expenseNameInput.value.trim();
    const amount = parseFloat(expenseAmountInput.value.trim());
    const date = expenseDateInput.value;

    // new expense object with validation
    if (name !== "" && !isNaN(amount) && amount > 0 && date !== "") {
      const newExpense = {
        id: Date.now(),
        name: name,
        amount: amount,
        date: date
      };

      expenses.push(newExpense);
      saveExpensesToLocal();
      renderExpenses();
      upadateTotal();

      // clear input
      expenseAmountInput.value = "";
      expenseNameInput.value = "";
      // Keep date as is for convenience or reset to today
      expenseDateInput.valueAsDate = new Date();
    }
  });

  function calculateTotal() {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  function formatDate(dateString) {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  }

  function renderExpenses() {
    expenseList.innerHTML = "";
    
    // Sort expenses by date (newest first) as a nice UX addition
    const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedExpenses.forEach(expense => {
      const li = document.createElement('li');
      
      const formattedDate = formatDate(expense.date);
      
      li.innerHTML = `
        <div class="expense-info">
          <span class="expense-name">${expense.name}</span>
          ${formattedDate ? `<span class="expense-date">${formattedDate}</span>` : ''}
        </div>
        <div class="expense-actions">
          <span class="expense-amount-display">$${expense.amount.toFixed(2)}</span>
          <button class="btn-delete" data-id="${expense.id}">Remove</button>
        </div>
      `;

      expenseList.appendChild(li);
    });
  }

  // Add expenses to local storage
  function saveExpensesToLocal() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }

  function upadateTotal() {
    totalAmount = calculateTotal();
    totalAmountDisplay.textContent = totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  expenseList.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-delete')) {
      const expenseId = parseInt(e.target.getAttribute('data-id'));

      expenses = expenses.filter(expense => expense.id !== expenseId);

      saveExpensesToLocal();
      renderExpenses();
      upadateTotal();
    }
  });

  clearAllBtn.addEventListener('click', () => {
    if (expenses.length > 0) {
      if (confirm('Are you sure you want to clear all expenses?')) {
        expenses = [];
        saveExpensesToLocal();
        renderExpenses();
        upadateTotal();
      }
    }
  });
});