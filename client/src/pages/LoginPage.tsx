import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/projects');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login gagal. Periksa email dan password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-box">
        <div className="eyebrow">RAB App</div>
        <h1>Masuk</h1>
        <p>Kelola anggaran proyek konstruksi Anda.</p>
        <form onSubmit={onSubmit} className="card auth-card form">
          <label className="field">Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Contoh: nama@email.com" required />
          </label>
          <label className="field">Password
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Masukkan password Anda" required />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" disabled={loading} type="submit">{loading ? 'Memproses...' : 'Masuk'}</button>
        </form>
        <p style={{ marginTop: 20, textAlign: 'center', color: '#64748b' }}>Belum punya akun? <Link to="/register">Daftar</Link></p>
      </div>
    </div>
  );
}
