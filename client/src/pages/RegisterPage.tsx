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
      setError(err.response?.data?.message || 'Register failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth-box">
      <h1>Register</h1>
      <form onSubmit={onSubmit} className="card form">
        <label>Nama<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Email<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" required /></label>
        <label>Password<input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" required /></label>
        <label>Konfirmasi Password<input value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} type="password" required /></label>
        {error && <p className="error">{error}</p>}
        <button disabled={loading} type="submit">{loading ? 'Loading...' : 'Register'}</button>
      </form>
      <p>Sudah punya akun? <Link to="/login">Login</Link></p>
    </div>
  );
}
