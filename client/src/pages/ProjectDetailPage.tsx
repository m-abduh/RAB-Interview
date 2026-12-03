import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import type { Project, Rab } from '../types';

const empty = { name: '', period: '', notes: '', status: 'draft' as Rab['status'] };

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);

  const load = async () => {
    const { data } = await api.get<{ data: Project }>(`/projects/${projectId}`);
    setProject(data.data);
  };

  useEffect(() => { void load(); }, [projectId]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (editingId) await api.put(`/rabs/${editingId}`, form);
    else await api.post(`/projects/${projectId}/rabs`, form);
    setForm(empty); setEditingId(null); await load();
  };

  const onDelete = async (id: number) => {
    if (!confirm('Hapus RAB?')) return;
    await api.delete(`/rabs/${id}`);
    await load();
  };

  if (!project) return <Layout><p>Loading...</p></Layout>;

  return (
    <Layout>
      <p><Link to="/projects">← Projects</Link></p>
      <h1>{project.name}</h1>
      <p>{project.client_name || '-'} | {project.location || '-'} | {project.status}</p>

      <h2>RAB</h2>
      <form onSubmit={onSubmit} className="card form grid2">
        <label>Nama RAB<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Periode<input value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} /></label>
        <label>Status
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Rab['status'] })}>
            <option value="draft">draft</option><option value="approved">approved</option><option value="archived">archived</option>
          </select>
        </label>
        <label className="full">Catatan<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        <div className="actions full">
          <button type="submit">{editingId ? 'Update' : 'Tambah'} RAB</button>
          {editingId && <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(empty); }}>Batal</button>}
        </div>
      </form>

      <div className="card">
        <table>
          <thead><tr><th>Nama</th><th>Periode</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            {(project.rabs || []).map((r) => (
              <tr key={r.id}>
                <td><Link to={`/rabs/${r.id}`}>{r.name}</Link></td>
                <td>{r.period || '-'}</td>
                <td>{r.status}</td>
                <td className="actions">
                  <button onClick={() => { setEditingId(r.id); setForm({ name: r.name, period: r.period || '', notes: r.notes || '', status: r.status }); }}>Edit</button>
                  <button className="danger" onClick={() => onDelete(r.id)}>Hapus</button>
                </td>
              </tr>
            ))}
            {(project.rabs || []).length === 0 && <tr><td colSpan={4}>Belum ada RAB.</td></tr>}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
