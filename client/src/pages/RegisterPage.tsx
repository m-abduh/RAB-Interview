import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.password_confirmation);
      navigate('/projects');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.email?.[0] || 'Registrasi gagal.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-box">
        <div className="eyebrow">RAB App</div>
        <h1>Buat Akun</h1>
        <p>Daftar untuk mulai mengelola RAB proyek.</p>
        <form onSubmit={onSubmit} className="card auth-card form">
          <label className="field">Nama Lengkap
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Budi Santoso" required />
          </label>
          <label className="field">Email
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" placeholder="Contoh: budi@email.com" required />
          </label>
          <label className="field">Password
            <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" placeholder="Minimal 8 karakter" required />
          </label>
          <label className="field">Konfirmasi Password
            <input value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} type="password" placeholder="Ulangi password" required />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" disabled={loading} type="submit">{loading ? 'Memproses...' : 'Daftar'}</button>
        </form>
        <p style={{ marginTop: 20, textAlign: 'center', color: '#64748b' }}>Sudah punya akun? <Link to="/login">Masuk</Link></p>
      </div>
    </div>
  );
}
