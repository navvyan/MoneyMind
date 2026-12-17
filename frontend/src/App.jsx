import { useState, useEffect } from "react";
import {
  LayoutDashboard, Wallet, TrendingUp, Target,
  Calculator, ArrowUpRight, ArrowDownRight,
  Plus, Trash2, IndianRupee, PieChart as PieIcon
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import "./App.css";
import api from "./api";

const money = (n) =>
  Number(n).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  });

const colors = [
  "#059669", "#6366f1", "#f59e0b",
  "#0ea5e9", "#ec4899", "#94a3b8"
];

function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState("Dashboard");

  const [transactions, setTransactions] =
    useState([]);

  const [investments, setInvestments] =
    useState([]);

  const [budget, setBudget] =
    useState(35000);

  const [goal, setGoal] =
    useState(100000);

  const [saved, setSaved] =
    useState(25000);

  const [form, setForm] = useState({
    name: "", category: "Food",
    type: "Expense", amount: ""
  });

  const [investment, setInvestment] = useState({
    name: "", type: "Stock",
    invested: "", current: ""
  });

  const [monthly, setMonthly] = useState(5000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);

  useEffect(() => {
    async function loadData() {
      try {
        const [t, i, s] = await Promise.all([
          api.get("/transactions"),
          api.get("/investments"),
          api.get("/settings")
        ]);

        setTransactions(t.data);
        setInvestments(i.data);
        setBudget(s.data.budget);
        setGoal(s.data.goal);
        setSaved(s.data.saved);
        setReady(true);
      } catch {
        setError("Unable to connect to the MoneyMind backend.");
      }
    }

    loadData();
  }, []);

  useEffect(() => {
    if (!ready) return;

    const timer = setTimeout(async () => {
      try {
        await api.put("/settings", {
          budget,
          goal,
          saved
        });
      } catch {
        setError("Unable to save financial settings.");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [budget, goal, saved, ready]);

  async function removeTransaction(id) {
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions(old => old.filter(t => t.id !== id));
      setError("");
    } catch {
      setError("Unable to delete transaction.");
    }
  }

  async function removeInvestment(id) {
    try {
      await api.delete(`/investments/${id}`);
      setInvestments(old => old.filter(i => i.id !== id));
      setError("");
    } catch {
      setError("Unable to delete investment.");
    }
  }



  const income = transactions
    .filter(t => t.type === "Income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter(t => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expenses;

  const invested = investments.reduce(
    (sum, i) => sum + i.invested, 0
  );

  const portfolio = investments.reduce(
    (sum, i) => sum + i.current, 0
  );

  const profit = portfolio - invested;
  const roi = invested ? profit / invested * 100 : 0;

  const spending = Object.entries(
    transactions
      .filter(t => t.type === "Expense")
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {})
  ).map(([name, value]) => ({ name, value }));

  const nav = [
    ["Dashboard", LayoutDashboard],
    ["Transactions", Wallet],
    ["Investments", TrendingUp],
    ["Budgets & Goals", Target],
    ["Calculator", Calculator]
  ];

  async function addTransaction(e) {
    e.preventDefault();

    if (!form.name.trim() || Number(form.amount) <= 0) return;

    try {
      const response = await api.post("/transactions", {
        name: form.name.trim(),
        category: form.category,
        type: form.type,
        amount: Number(form.amount)
      });

      setTransactions(old => [...old, response.data]);

      setForm({
        name: "",
        category: "Food",
        type: "Expense",
        amount: ""
      });

      setError("");
    } catch {
      setError("Unable to add transaction.");
    }
  }


  async function addInvestment(e) {
    e.preventDefault();

    if (!investment.name.trim() ||
        Number(investment.invested) <= 0 ||
        Number(investment.current) < 0) return;

    try {
      const response = await api.post("/investments", {
        name: investment.name.trim(),
        type: investment.type,
        invested: Number(investment.invested),
        current: Number(investment.current)
      });

      setInvestments(old => [...old, response.data]);

      setInvestment({
        name: "",
        type: "Stock",
        invested: "",
        current: ""
      });

      setError("");
    } catch {
      setError("Unable to add investment.");
    }
  }


  const r = rate / 1200;
  const n = years * 12;
  const sip = r === 0
    ? monthly * n
    : monthly * ((Math.pow(1 + r, n) - 1) / r);

  function stat(label, value, Icon, color) {
    return (
      <div className="stat">
        <div className={"stat-icon " + color}>
          <Icon size={21} />
        </div>
        <p>{label}</p>
        <h2>{value}</h2>
      </div>
    );
  }

  function transactionTable() {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Category</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(t => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td>{t.category}</td>
                <td>
                  <span className={
                    t.type === "Income" ? "positive" : "negative"
                  }>{t.type}</span>
                </td>
                <td>{money(t.amount)}</td>
                <td>
                  <button className="delete"
                    aria-label={"Delete " + t.name}
                    onClick={() => removeTransaction(t.id)}>
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (!ready) {
    return (
      <div style={{ padding: 40 }}>
        <h2>MoneyMind</h2>
        <p>{error || "Connecting to database..."}</p>
        {error && (
          <button onClick={() => window.location.reload()}>
            Retry connection
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo"><IndianRupee /></div>
          <div>
            <h2>MoneyMind</h2>
            <small>SMART FINANCE</small>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {nav.map(([name, Icon]) => (
            <button key={name}
              className={page === name ? "active" : ""}
              onClick={() => setPage(name)}>
              <Icon size={20} /> {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span>MoneyMind v1.0</span>
          <small>Personal Finance Platform</small>
        </div>
      </aside>

      <main>
      {error && (
  <div className="error-banner" role="alert">
    {error}
  </div>
)}
        <header>
          <div>
            <p className="eyebrow">PERSONAL FINANCE WORKSPACE</p>
            <h1>{page}</h1>
            <p className="muted">
              Take control of your financial future.
            </p>
          </div>
          <span className="demo-badge">Demo workspace</span>
        </header>

        {page === "Dashboard" && (
          <>
            <div className="hero">
              <p>AVAILABLE CASH BALANCE</p>
              <h1>{money(balance)}</h1>
              <span>Income minus recorded expenses</span>
            </div>

            <div className="stats-grid">
              {stat("Total Income", money(income), ArrowUpRight, "green")}
              {stat("Total Expenses", money(expenses), ArrowDownRight, "red")}
              {stat("Portfolio Value", money(portfolio), TrendingUp, "blue")}
              {stat("Investment ROI", roi.toFixed(2) + "%", PieIcon, "purple")}
            </div>

            <div className="chart-grid">
              <section className="panel">
                <h3>Cash Flow Overview</h3>
                <p className="muted">Income and expense comparison</p>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={[
                    { name: "Income", amount: income },
                    { name: "Expenses", amount: expenses }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={v => money(v)} />
                    <Bar dataKey="amount" radius={[8,8,0,0]}>
                      <Cell fill="#059669" />
                      <Cell fill="#f59e0b" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section className="panel">
                <h3>Spending Breakdown</h3>
                <p className="muted">Expenses by category</p>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={spending} dataKey="value"
                      nameKey="name" innerRadius={55}
                      outerRadius={90} paddingAngle={3}>
                      {spending.map((s, i) => (
                        <Cell key={s.name}
                          fill={colors[i % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={v => money(v)} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="legend">
                  {spending.map((s, i) => (
                    <span key={s.name}>
                      <i style={{
                        background: colors[i % colors.length]
                      }} /> {s.name}
                    </span>
                  ))}
                </div>
              </section>
            </div>

            <section className="panel">
              <h3>Recent Transactions</h3>
              {transactionTable()}
            </section>
          </>
        )}

        {page === "Transactions" && (
          <>
            <section className="panel">
              <h3>Add Transaction</h3>
              <form onSubmit={addTransaction}>
                <input required placeholder="Description"
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})} />

                <select value={form.type}
                  onChange={e => setForm({...form, type: e.target.value})}>
                  <option>Expense</option>
                  <option>Income</option>
                </select>

                <select value={form.category}
                  onChange={e => setForm({...form, category: e.target.value})}>
                  {["Food","Housing","Lifestyle","Travel","Utilities",
                    "Salary","Investment","Other"].map(c =>
                    <option key={c}>{c}</option>
                  )}
                </select>

                <input required type="number" min="0.01" step="0.01"
                  placeholder="Amount (INR)" value={form.amount}
                  onChange={e => setForm({...form, amount: e.target.value})} />

                <button className="primary">
                  <Plus size={18} /> Add Transaction
                </button>
              </form>
            </section>
            <section className="panel">
              <h3>Transaction History</h3>
              {transactionTable()}
            </section>
          </>
        )}

        {page === "Investments" && (
          <>
            <div className="stats-grid">
              {stat("Invested Capital", money(invested), Wallet, "blue")}
              {stat("Current Value", money(portfolio), TrendingUp, "green")}
              {stat("Profit / Loss", money(profit), ArrowUpRight, "purple")}
              {stat("Total ROI", roi.toFixed(2) + "%", PieIcon, "green")}
            </div>

            <section className="panel">
              <h3>Add Investment</h3>
              <form onSubmit={addInvestment}>
                <input required placeholder="Asset name"
                  value={investment.name}
                  onChange={e => setInvestment({...investment, name:e.target.value})} />
                <select value={investment.type}
                  onChange={e => setInvestment({...investment, type:e.target.value})}>
                  <option>Stock</option>
                  <option>Mutual Fund</option>
                  <option>ETF</option>
                  <option>Bond</option>
                  <option>Other</option>
                </select>
                <input required type="number" min="0.01" step="0.01"
                  placeholder="Invested amount" value={investment.invested}
                  onChange={e => setInvestment({...investment, invested:e.target.value})} />
                <input required type="number" min="0" step="0.01"
                  placeholder="Current value" value={investment.current}
                  onChange={e => setInvestment({...investment, current:e.target.value})} />
                <button className="primary">
                  <Plus size={18} /> Add Investment
                </button>
              </form>
            </section>

            <section className="panel">
              <h3>Portfolio Holdings</h3>
              <p className="muted">Manually entered valuations, not live market prices.</p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Asset</th><th>Type</th>
                      <th>Invested</th><th>Current Value</th>
                      <th>Return</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {investments.map(i => (
                      <tr key={i.id}>
                        <td>{i.name}</td><td>{i.type}</td>
                        <td>{money(i.invested)}</td>
                        <td>{money(i.current)}</td>
                        <td className={i.current >= i.invested ? "positive" : "negative"}>
                          {((i.current-i.invested)/i.invested*100).toFixed(2)}%
                        </td>
                        <td>
                          <button className="delete"
                            aria-label={"Delete " + i.name}
                            onClick={() => removeInvestment(i.id)}>
                            <Trash2 size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {page === "Budgets & Goals" && (
          <div className="chart-grid">
            <section className="panel">
              <h3>Expense Budget</h3>
              <label>Budget limit (INR)</label>
              <input type="number" min="1" value={budget}
                onChange={e => setBudget(Math.max(1, Number(e.target.value)))} />
              <h2>{money(expenses)} / {money(budget)}</h2>
              <div className="progress">
                <div style={{
                  width: Math.min(expenses / budget * 100, 100) + "%",
                  background: expenses > budget ? "#dc2626" : "#059669"
                }} />
              </div>
              <p className={expenses > budget ? "negative" : "positive"}>
                {expenses > budget
                  ? "Budget exceeded by " + money(expenses-budget)
                  : money(budget-expenses) + " remaining"}
              </p>
            </section>

            <section className="panel">
              <h3>Savings Goal</h3>
              <label>Target amount (INR)</label>
              <input type="number" min="1" value={goal}
                onChange={e => setGoal(Math.max(1, Number(e.target.value)))} />
              <label>Amount saved (INR)</label>
              <input type="number" min="0" value={saved}
                onChange={e => setSaved(Math.max(0, Number(e.target.value)))} />
              <h2>{(saved/goal*100).toFixed(1)}% completed</h2>
              <div className="progress">
                <div style={{
                  width: Math.min(saved/goal*100,100) + "%"
                }} />
              </div>
              <p className="muted">
                {money(Math.max(0,goal-saved))} left to save
              </p>
            </section>
          </div>
        )}

        {page === "Calculator" && (
          <div className="chart-grid">
            <section className="panel">
              <h3>SIP Investment Calculator</h3>
              <label>Monthly investment (INR)</label>
              <input type="number" min="0" value={monthly}
                onChange={e => setMonthly(Math.max(0,Number(e.target.value)))} />
              <label>Expected annual return (%)</label>
              <input type="number" min="0" max="100" value={rate}
                onChange={e => setRate(Math.min(100,Math.max(0,Number(e.target.value))))} />
              <label>Investment period (years)</label>
              <input type="number" min="1" max="50" value={years}
                onChange={e => setYears(Math.min(50,Math.max(1,Number(e.target.value))))} />
              <p className="muted">
                Illustrative projection assuming monthly compounding
                and end-of-month contributions. Returns are not guaranteed.
              </p>
            </section>

            <section className="panel">
              <h3>Projected Investment Value</h3>
              <h1 className="positive">{money(sip)}</h1>
              <p>Total invested: {money(monthly*n)}</p>
              <p>Estimated returns: {money(sip-monthly*n)}</p>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={[
                    {name:"Invested", value:monthly*n},
                    {name:"Returns", value:Math.max(0,sip-monthly*n)}
                  ]} dataKey="value" nameKey="name"
                    innerRadius={55} outerRadius={90}>
                    <Cell fill="#6366f1" />
                    <Cell fill="#059669" />
                  </Pie>
                  <Tooltip formatter={v => money(v)} />
                </PieChart>
              </ResponsiveContainer>
            </section>
          </div>
        )}

        <footer>MoneyMind © 2026 · Educational FinTech Project</footer>
      </main>
    </div>
  );
}

export default App;
