import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("Current");

  const fetchAccounts = async () => {
    const snapshot = await getDocs(collection(db, "accounts"));
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setAccounts(data);
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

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

  return (
    <div style={{ padding: "20px" }}>
      <h1>Accounts</h1>

      <div style={{ marginBottom: "20px" }}>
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

        <button onClick={addAccount}>Add</button>
      </div>

      <ul>
        {accounts.map((acc) => (
          <li key={acc.id}>
            {acc.name} — {acc.type}
          </li>
        ))}
      </ul>
    </div>
  );
}