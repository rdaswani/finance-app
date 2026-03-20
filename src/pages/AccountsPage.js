import { useEffect, useState } from "react";
import "./AccountsPage.css";
import { db } from "../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

export default function AccountsPage() {
  const [darkMode, setDarkMode] = useState(true);
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [showAddBalance, setShowAddBalance] = useState(false);

  const [accounts, setAccounts] = useState([]);
  const [balances, setBalances] = useState([]);

  const [name, setName] = useState("");
  const [type, setType] = useState("Current");
  const [selectedAccount, setSelectedAccount] = useState("");
  const [amount, setAmount] = useState("");

  const getTime = (date) => {
    if (!date) return 0;
    if (date.seconds) return date.seconds;
    return new Date(date).getTime();
  };

  useEffect(() => {
    fetchAccounts();
    fetchBalances();
  }, []);

  const fetchAccounts = async () => {
    const snapshot = await getDocs(collection(db, "accounts"));
    setAccounts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchBalances = async () => {
    const snapshot = await getDocs(collection(db, "balances"));
    setBalances(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const addAccount = async () => {
    if (!name) return;

    await addDoc(collection(db, "accounts"), {
      name,
      type,
      createdAt: new Date(),
    });

    setName("");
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
  };

  const calculateNetWorth = () => {
    let total = 0;

    accounts.forEach((acc) => {
      const accountBalances = balances.filter(
        (b) => b.accountId === acc.id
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

      {/* SIDEBAR */}
      <div className="sidebar">
        <div className="logo">WealthVault</div>
        <div className="nav-link">Dashboard</div>
        <div className="nav-link active">Accounts</div>
      </div>

      {/* CONTENT */}
      <div className="content">

        {/* HEADER */}
        <div className="header">
          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>

        {/* HERO */}
        <div className="hero">
          <div>Total Net Worth</div>
          <h1>£{calculateNetWorth()}</h1>
        </div>

        {/* ACTIONS */}
        <div className="actions">
          <button onClick={() => setShowAddAccount(!showAddAccount)}>
            + Account
          </button>
          <button onClick={() => setShowAddBalance(!showAddBalance)}>
            + Balance
          </button>
        </div>

        {/* FORMS */}
        {showAddAccount && (
          <div className="form">
            <input placeholder="Account Name" value={name} onChange={(e) => setName(e.target.value)} />
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option>Current</option>
              <option>Savings</option>
              <option>ISA</option>
            </select>
            <button onClick={addAccount}>Save</button>
          </div>
        )}

        {showAddBalance && (
          <div className="form">
            <select value={selectedAccount} onChange={(e) => setSelectedAccount(e.target.value)}>
              <option value="">Select Account</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>

            <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <button onClick={addBalance}>Save</button>
          </div>
        )}

        {/* GRID */}
        <div className="grid">
          {accounts.map((acc) => {
            const accountBalances = balances.filter(
              (b) => b.accountId === acc.id
            );

            let latest = null;

            accountBalances.forEach((b) => {
              if (!latest || getTime(b.date) > getTime(latest.date)) {
                latest = b;
              }
            });

            return (
              <div key={acc.id} className="card">
                <h3>{acc.name}</h3>
                <div>{acc.type}</div>
                <div className="balance">
                  £{latest ? latest.amount : 0}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}