import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import type { Project } from '../types';

const empty = { name: '', location: '', client_name: '', description: '', status: 'draft' as Project['status'] };

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    const { data } = await api.get<{ data: Project[] }>('/projects');
    setProjects(data.data);
  };

  useEffect(() => { void load(); }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) await api.put(`/projects/${editingId}`, form);
      else await api.post('/projects', form);
      setForm(empty);
      setEditingId(null);
      await load();
    } catch (err: any) { setError(err.response?.data?.message || 'Gagal menyimpan project.'); }
  };

  const onEdit = (p: Project) => {
    setEditingId(p.id);
    setForm({ name: p.name, location: p.location || '', client_name: p.client_name || '', description: p.description || '', status: p.status });
  };

  const onDelete = async (id: number) => {
    if (!confirm('Hapus project?')) return;
    await api.delete(`/projects/${id}`);
    await load();
  };

  return (
    <Layout>
      <h1>Projects</h1>
      <form onSubmit={onSubmit} className="card form grid2">
        <label>Nama<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Lokasi<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
        <label>Klien<input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} /></label>
        <label>Status
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Project['status'] })}>
            <option value="draft">draft</option><option value="active">active</option><option value="completed">completed</option>
          </select>
        </label>
        <label className="full">Deskripsi<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        {error && <p className="error full">{error}</p>}
        <div className="actions full">
          <button type="submit">{editingId ? 'Update' : 'Tambah'} Project</button>
          {editingId && <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(empty); }}>Batal</button>}
        </div>
      </form>

      <div className="card">
        <table>
          <thead><tr><th>Nama</th><th>Klien</th><th>Status</th><th>RAB</th><th>Aksi</th></tr></thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/projects/${p.id}`}>{p.name}</Link></td>
                <td>{p.client_name || '-'}</td>
                <td>{p.status}</td>
                <td>{p.rabs_count ?? 0}</td>
                <td className="actions">
                  <button onClick={() => onEdit(p)}>Edit</button>
                  <button className="danger" onClick={() => onDelete(p.id)}>Hapus</button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && <tr><td colSpan={5}>Belum ada project.</td></tr>}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
