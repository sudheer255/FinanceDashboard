import React, { useState, useEffect, createContext, useContext } from "react";

const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : [];
  });

  const [role, setRole] = useState("Viewer");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  return (
    <AppContext.Provider
      value={{ transactions, setTransactions, role, setRole, filter, setFilter }}
    >
      {children}
    </AppContext.Provider>
  );
};

const useApp = () => useContext(AppContext);


const AddTransaction = () => {
  const { transactions, setTransactions, role } = useApp();
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");

  if (role !== "Admin") return null;

  const addTransaction = () => {
    if (!amount) return;

    const newTransaction = {
      id: Date.now(),
      amount: Number(amount),
      category,
      date: new Date().toISOString().slice(0, 7),
    };

    setTransactions([...transactions, newTransaction]);
    setAmount("");
  };

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Add Transaction</h3>
      <input
        type="number"
        placeholder="Enter amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>Food</option>
        <option>Travel</option>
        <option>Shopping</option>
      </select>
      <button onClick={addTransaction}>Add</button>
    </div>
  );
};

const Insights = () => {
  const { transactions } = useApp();

  if (transactions.length === 0) return <p>No data available</p>;

  const categoryTotals = {};
  const monthlyTotals = {};

  transactions.forEach((t) => {
    categoryTotals[t.category] =
      (categoryTotals[t.category] || 0) + t.amount;

    monthlyTotals[t.date] = (monthlyTotals[t.date] || 0) + t.amount;
  });

  const highestCategory = Object.entries(categoryTotals).sort(
    (a, b) => b[1] - a[1]
  )[0];

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Insights</h3>
      <p>
        <b>Highest Spending Category:</b> {highestCategory[0]}
      </p>

      <h4>Monthly Comparison:</h4>
      {Object.entries(monthlyTotals).map(([month, total]) => (
        <p key={month}>
          {month}: ₹{total}
        </p>
      ))}
    </div>
  );
};

const TransactionList = () => {
  const { transactions, filter } = useApp();

  const filteredTransactions =
    filter === "All"
      ? transactions
      : transactions.filter((t) => t.category === filter);

  if (filteredTransactions.length === 0)
    return <p>No transactions found</p>;

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Transactions</h3>
      {filteredTransactions.map((t) => (
        <div key={t.id}>
          ₹{t.amount} - {t.category} ({t.date})
        </div>
      ))}
    </div>
  );
};

function App() {
  const { role, setRole, setFilter } = useApp();

  return (
    <div style={{ padding: 20 }}>
      <h1>Finance Dashboard</h1>

     
      <div>
        <label>Role: </label>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option>Viewer</option>
          <option>Admin</option>
        </select>
      </div>

    
      <div style={{ marginTop: 10 }}>
        <label>Filter: </label>
        <select onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          <option>Food</option>
          <option>Travel</option>
          <option>Shopping</option>
        </select>
      </div>

      <AddTransaction />
      <Insights />
      <TransactionList />
    </div>
  );
}

export const Root = () => (
  <AppProvider>
    <App />
  </AppProvider>
);
