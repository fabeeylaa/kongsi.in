import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Gagal login');
        return;
      }

      login(data.token, data.username); // simpen ke context + localStorage
      navigate('/dashboard');
    } catch (err) {
      setError('Gak bisa konek ke server');
    }
  };

  return (
    <div className="min-h-screen bg-[#14181F] text-[#EDEAE3] flex items-center justify-center px-6">
      <form onSubmit={handleLogin} className="w-full max-w-sm bg-[#1C222C] border border-[#2C3340] rounded-xl p-8">
        <h1 className="text-2xl font-bold mb-6">Login Kongsi.in</h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-2 mb-4">
            {error}
          </div>
        )}

        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          className="w-full bg-[#14181F] border border-[#2C3340] rounded-lg px-4 py-3 mb-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#F2568B]/50"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full bg-[#14181F] border border-[#2C3340] rounded-lg px-4 py-3 mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F2568B]/50"
        />

        <button type="submit" className="w-full bg-[#F2568B] text-[#14181F] font-semibold py-3 rounded-lg hover:bg-[#F581AC] transition">
          Login
        </button>

        <p className="text-sm text-[#6B7280] mt-4 text-center">
          Belum punya akun? <Link to="/register" className="text-[#F2568B] hover:underline">Daftar</Link>
        </p>
      </form>
    </div>
  );
}