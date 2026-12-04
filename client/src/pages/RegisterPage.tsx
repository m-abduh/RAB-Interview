import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ui } from '../ui';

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
    <div className="grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-[460px]">
        <div className={ui.eyebrow}>RAB App</div>
        <h1 className="m-0 mb-2 text-[2rem] font-bold tracking-[-0.03em] text-ink">Buat Akun</h1>
        <p className="m-0 mb-6 text-muted">Daftar untuk mulai mengelola RAB proyek.</p>
        <form onSubmit={onSubmit} className={`${ui.cardStatic} ${ui.form} p-7`}>
          <label className={ui.field}>Nama Lengkap
            <input className={ui.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Budi Santoso" required />
          </label>
          <label className={ui.field}>Email
            <input className={ui.input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" placeholder="Contoh: budi@email.com" required />
          </label>
          <label className={ui.field}>Password
            <input className={ui.input} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" placeholder="Minimal 8 karakter" required />
          </label>
          <label className={ui.field}>Konfirmasi Password
            <input className={ui.input} value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} type="password" placeholder="Ulangi password" required />
          </label>
          {error && <p className={ui.error}>{error}</p>}
          <button className={ui.btnPrimary} disabled={loading} type="submit">{loading ? 'Memproses...' : 'Daftar'}</button>
        </form>
        <p className="mt-5 text-center text-muted">Sudah punya akun? <Link to="/login">Masuk</Link></p>
      </div>
    </div>
  );
}
