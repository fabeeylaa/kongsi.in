import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

export default function Dashboard() {
  const { username, token, logout } = useAuth();
  const navigate = useNavigate();

  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [membersInput, setMembersInput] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    const res = await fetch(`${API_URL}/groups`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setGroups(data);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const createGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    // Ubah "Budi, Sinta, Kamu" jadi array ["Budi", "Sinta", "Kamu"]
    const members = membersInput
      .split(',')
      .map(m => m.trim())
      .filter(m => m.length > 0);

    if (members.length === 0) return;

    await fetch(`${API_URL}/groups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name: groupName, members })
    });

    setGroupName('');
    setMembersInput('');
    setShowForm(false);
    fetchGroups();
  };

  return (
    <div className="min-h-screen bg-[#14181F] text-[#EDEAE3] px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Halo, {username} 👋</h1>
          <button onClick={handleLogout} className="text-sm text-[#6B7280] hover:text-red-400 transition">
            Logout
          </button>
        </div>

        {/* Tombol buka form */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full bg-[#F2568B] text-[#14181F] font-semibold py-3 rounded-lg hover:bg-[#F581AC] transition mb-6"
          >
            + Bikin Grup Baru
          </button>
        )}

        {/* Form bikin grup */}
        {showForm && (
          <form onSubmit={createGroup} className="bg-[#1C222C] border border-[#2C3340] rounded-xl p-5 mb-6 space-y-3">
            <input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Nama grup, misal: Next Bali 2026"
              className="w-full bg-[#14181F] border border-[#2C3340] rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#F2568B]/50"
            />
            <input
              value={membersInput}
              onChange={(e) => setMembersInput(e.target.value)}
              placeholder="Berapa Orang?"
              className="w-full bg-[#14181F] border border-[#2C3340] rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#F2568B]/50"
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-[#F2568B] text-[#14181F] font-semibold py-3 rounded-lg hover:bg-[#F581AC] transition">
                Simpan
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 border border-[#2C3340] rounded-lg text-sm text-[#6B7280] hover:text-[#EDEAE3] transition"
              >
                Batal
              </button>
            </div>
          </form>
        )}

        {/* List grup */}
        {groups.length === 0 && !showForm && (
          <p className="text-[#6B7280] text-center py-10">Belum ada grup. Yuk bikin dulu!</p>
        )}

        <div className="space-y-3">
          {groups.map(group => (
            <Link
              key={group.id}
              to={`/group/${group.id}`}
              className="block bg-[#1C222C] border border-[#2C3340] rounded-xl p-5 hover:border-[#F2568B]/50 transition"
            >
              <h3 className="font-semibold text-lg">{group.name}</h3>
              <p className="text-xs text-[#6B7280] mt-1">
                {group.members.length} anggota · {group.expenses.length} transaksi
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}