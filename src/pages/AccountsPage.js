import { useEffect, useState } from "react";
import "./AccountsPage.css";
import { db } from "../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

export default function AccountsPage() {
  const [darkMode, setDarkMode] = useState(true);

  const [showAddAccount, setShowAddAccount] = useState(false);
  const [showAddBalance, setShowAddBalance] = useState(false);

  const [accounts, setAccounts] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("Current");
  const [selectedAccount, setSelectedAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [balances, setBalances] = useState([]);
  const [notes, setNotes] = useState("");

  const getTime = (date) => {
    if (!date) return 0;
    if (date.seconds) return date.seconds;
    return new Date(date).getTime();
  };

  const fetchAccounts = async () => {
    const snapshot = await getDocs(collection(db, "accounts"));
    setAccounts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchBalances = async () => {
    const snapshot = await getDocs(collection(db, "balances"));
    setBalances(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchAccounts();
    fetchBalances();
  }, []);

  const addAccount = async () => {
    if (accounts.some((acc) => acc.name === name)) {
      alert("Account name must be unique");
      return;
    }

    if (!name) return;

    await addDoc(collection(db, "accounts"), {
      name,
      type,
      notes,
      createdAt: new Date(),
    });

    setName("");
    setNotes("");
    fetchAccounts();
  };

  const addBalance = async () => {
    if (!selectedAccount || !amount) return;

    await addDoc(collection(db, "balances"), {
      accountId: selectedAccount,
      amount: Number(amount),
      date: new Date(),
    });

    fetchBalances();
    setAmount("");
    setSelectedAccount("");
  };

  const calculateNetWorth = () => {
    let total = 0;

    accounts.forEach((acc) => {
      const accountBalances = balances.filter(
        (b) => String(b.accountId) === String(acc.id)
      );

      let latest = null;

      accountBalances.forEach((b) => {
        if (!latest || getTime(b.date) > getTime(latest.date)) {
          latest = b;
        }
      });

      if (latest) total += latest.amount;
    });

    return total;
  };

  return (
    <div className={darkMode ? "app" : "app light"}>
      
      {/* HEADER */}
      <header className="header">
        <div className="logo">
          <div className="logo-mark">W</div>
          <div className="logo-text">WealthVault</div>
        </div>

        <button onClick={() => setDarkMode(!darkMode)} className="theme-toggle">
          {darkMode ? "☀️" : "🌙"}
        </button>
      </header>

      {/* NAV */}
      <nav className="nav">
        <button className="nav-item">Dashboard</button>
        <button className="nav-item active">Accounts</button>
      </nav>

      <main>

        {/* HERO */}
        <div className="hero">
          <div className="hero-label">Total Net Worth</div>
          <div className="hero-value">£{calculateNetWorth()}</div>
          <div className="hero-sub">
            {accounts.length} accounts tracked
          </div>
        </div>

        {/* ACTION BAR */}
        <div className="action-bar">
          <button onClick={() => setShowAddAccount(!showAddAccount)}>
            + Add Account
          </button>

          <button onClick={() => setShowAddBalance(!showAddBalance)}>
            + Add Balance
          </button>
        </div>

        {/* ADD ACCOUNT */}
        {showAddAccount && (
          <div className="card">
            <h3>Add Account</h3>

            <input
              placeholder="Account Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option>Current</option>
              <option>Savings</option>
              <option>ISA</option>
              <option>Pension</option>
              <option>Investment</option>
              <option>Other</option>
            </select>

            <textarea
              placeholder="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <button onClick={addAccount}>Save</button>
          </div>
        )}

        {/* ADD BALANCE */}
        {showAddBalance && (
          <div className="card">
            <h3>Add Balance</h3>

            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
            >
              <option value="">Select Account</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} — {acc.type}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />

            <button onClick={addBalance}>Save</button>
          </div>
        )}

        {/* ACCOUNTS */}
        <div className="card">
          <h3>Accounts</h3>

          {accounts.map((acc) => {
            const accountBalances = balances.filter(
              (b) => String(b.accountId) === String(acc.id)
            );

            let latest = null;

            accountBalances.forEach((b) => {
              if (!latest || getTime(b.date) > getTime(latest.date)) {
                latest = b;
              }
            });

            return (
              <div key={acc.id} className="account-item">
                <div>
                  <div className="account-name">{acc.name}</div>
                  <div className="account-meta">{acc.type}</div>
                </div>

                <div className="account-balance">
                  £{latest ? latest.amount : 0}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}