import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ui } from '../ui';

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
    <div className="grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-[460px]">
        <div className={ui.eyebrow}>RAB App</div>
        <h1 className="m-0 mb-2 text-[2rem] font-bold tracking-[-0.03em] text-ink">Masuk</h1>
        <p className="m-0 mb-6 text-muted">Kelola anggaran proyek konstruksi Anda.</p>
        <form onSubmit={onSubmit} className={`${ui.cardStatic} ${ui.form} p-7`}>
          <label className={ui.field}>Email
            <input className={ui.input} value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Contoh: nama@email.com" required />
          </label>
          <label className={ui.field}>Password
            <input className={ui.input} value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Masukkan password Anda" required />
          </label>
          {error && <p className={ui.error}>{error}</p>}
          <button className={ui.btnPrimary} disabled={loading} type="submit">{loading ? 'Memproses...' : 'Masuk'}</button>
        </form>
        <p className="mt-5 text-center text-muted">Belum punya akun? <Link to="/register">Daftar</Link></p>
      </div>
    </div>
  );
}
