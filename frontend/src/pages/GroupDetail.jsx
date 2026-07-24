import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { calculateBalances, simplifyDebts } from '../utils/calculateBalance';

const API_URL = import.meta.env.VITE_API_URL;

export default function GroupDetail() {
  const { id } = useParams();
  const { token } = useAuth();

  const [group, setGroup] = useState(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [splitBetween, setSplitBetween] = useState([]);

  useEffect(() => {
    fetchGroup();
  }, []);

  const fetchGroup = async () => {
    const res = await fetch(`${API_URL}/groups/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setGroup(data);
    // default: paidBy orang pertama, split ke semua orang
    if (data.members.length > 0) {
      setPaidBy(data.members[0]);
      setSplitBetween(data.members);
    }
  };

  const toggleSplitMember = (member) => {
    setSplitBetween(prev =>
      prev.includes(member) ? prev.filter(m => m !== member) : [...prev, member]
    );
  };

  const addExpense = async (e) => {
    e.preventDefault();
    if (!description.trim() || !amount || splitBetween.length === 0) return;

    await fetch(`${API_URL}/groups/${id}/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        description,
        amount: Number(amount),
        paidBy,
        splitBetween
      })
    });

    setDescription('');
    setAmount('');
    fetchGroup();
  };

  const deleteExpense = async (expenseId) => {
    await fetch(`${API_URL}/groups/${id}/expenses/${expenseId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchGroup();
  };

  if (!group) return <div className="min-h-screen bg-[#14181F] text-[#EDEAE3] p-10">Loading...</div>;

  const balances = calculateBalances(group);
  const debts = simplifyDebts(balances);

  const formatRupiah = (num) => `Rp${Math.round(num).toLocaleString('id-ID')}`;

  return (
    <div className="min-h-screen bg-[#14181F] text-[#EDEAE3] px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <Link to="/dashboard" className="text-sm text-[#6B7280] hover:text-[#EDEAE3] transition">
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-bold mt-2 mb-6">{group.name}</h1>

        {/* Ringkasan Hutang */}
        <div className="bg-[#1C222C] border border-[#2C3340] rounded-xl p-5 mb-6">
          <h2 className="font-semibold mb-3">💸 Ringkasan</h2>
          {debts.length === 0 ? (
            <p className="text-sm text-[#6B7280]">Tidak ada hutang, hati pun senang. Cihuyy</p>
          ) : (
            <div className="space-y-2">
              {debts.map((d, i) => (
                <p key={i} className="text-sm">
                  <span className="text-[#F2568B] font-medium">{d.from}</span> yuk bayar ke{' '}
                  <span className="text-[#F2568B] font-medium">{d.to}</span>: {formatRupiah(d.amount)}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Form tambah pengeluaran */}
        <form onSubmit={addExpense} className="bg-[#1C222C] border border-[#2C3340] rounded-xl p-5 mb-6 space-y-3">
          <h2 className="font-semibold mb-1">Tambah Pengeluaran</h2>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Isi deskripsi, misal nih: jajan cimol bojot aa"
            className="w-full bg-[#14181F] border border-[#2C3340] rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#F2568B]/50"
          />
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Jumlah, misal: 200000"
            className="w-full bg-[#14181F] border border-[#2C3340] rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#F2568B]/50"
          />

          <div>
            <p className="text-xs text-[#6B7280] mb-2">Siapa yang bayar?</p>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="w-full bg-[#14181F] border border-[#2C3340] rounded-lg px-4 py-3 text-sm focus:outline-none"
            >
              {group.members.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div>
            <p className="text-xs text-[#6B7280] mb-2">Dibagi ke siapa aja?</p>
            <div className="flex flex-wrap gap-2">
              {group.members.map(m => (
                <button
                  type="button"
                  key={m}
                  onClick={() => toggleSplitMember(m)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition ${
                    splitBetween.includes(m)
                      ? 'bg-[#F2568B] text-[#14181F] border-[#F2568B]'
                      : 'border-[#2C3340] text-[#6B7280]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full bg-[#F2568B] text-[#14181F] font-semibold py-3 rounded-lg hover:bg-[#F581AC] transition">
            Tambah
          </button>
        </form>

        {/* List pengeluaran */}
        <h2 className="font-semibold mb-3">Riwayat Pengeluaran</h2>
        <div className="space-y-2">
          {group.expenses.length === 0 && (
            <p className="text-sm text-[#6B7280]">Belum ada pengeluaran.</p>
          )}
          {group.expenses.map(exp => (
            <div key={exp.id} className="bg-[#1C222C] border border-[#2C3340] rounded-lg p-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-sm">{exp.description}</p>
                <p className="text-xs text-[#6B7280]">
                  {exp.paidBy} bayar {formatRupiah(exp.amount)} · dibagi {exp.splitBetween.length} orang
                </p>
              </div>
              <button onClick={() => deleteExpense(exp.id)} className="text-[#6B7280] hover:text-red-400 text-sm transition">
                Hapus
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}