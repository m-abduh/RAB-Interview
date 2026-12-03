import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import type { Project } from '../types';

const empty = { name: '', location: '', client_name: '', description: '', status: 'draft' as Project['status'] };

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await api.get<{ data: Project[] }>('/projects');
    setProjects(data.data);
  };

  useEffect(() => { void load(); }, []);

  const closeModal = () => { setOpen(false); setEditingId(null); setForm(empty); setError(''); };
  const openCreate = () => { setForm(empty); setEditingId(null); setError(''); setOpen(true); };
  const openEdit = (p: Project) => {
    setEditingId(p.id);
    setForm({ name: p.name, location: p.location || '', client_name: p.client_name || '', description: p.description || '', status: p.status });
    setError('');
    setOpen(true);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingId) await api.put(`/projects/${editingId}`, form);
      else await api.post('/projects', form);
      closeModal();
      await load();
    } catch (err: any) { setError(err.response?.data?.message || 'Gagal menyimpan project.'); }
    finally { setSaving(false); }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Hapus project ini? Semua RAB di dalamnya juga akan terhapus.')) return;
    await api.delete(`/projects/${id}`);
    await load();
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <div className="eyebrow">Manajemen Proyek</div>
          <h1>Proyek Konstruksi</h1>
          <p>Kelola proyek pembangunan, klien, dan RAB dalam satu tempat.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Tambah Proyek</button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <h3>Belum ada proyek</h3>
          <p>Mulai dengan membuat proyek konstruksi pertama Anda.</p>
          <button className="btn btn-primary" onClick={openCreate}>Buat Proyek</button>
        </div>
      ) : (
        <div className="card-grid">
          {projects.map((p) => (
            <article key={p.id} className="item-card">
              <div className="item-card-header">
                <h3 className="item-card-title"><Link to={`/projects/${p.id}`}>{p.name}</Link></h3>
                <span className={`badge badge-${p.status}`}>{p.status}</span>
              </div>
              <div className="item-card-meta">
                <div className="meta-row"><span className="meta-label">Klien</span><span className="meta-value">{p.client_name || '-'}</span></div>
                <div className="meta-row"><span className="meta-label">Lokasi</span><span className="meta-value">{p.location || '-'}</span></div>
                <div className="meta-row"><span className="meta-label">Jumlah RAB</span><span className="meta-value">{p.rabs_count ?? 0}</span></div>
              </div>
              {p.description && <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>{p.description}</p>}
              <div className="item-card-footer">
                <Link to={`/projects/${p.id}`} className="btn btn-secondary btn-sm">Buka</Link>
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => onDelete(p.id)}>Hapus</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={open} title={editingId ? 'Edit Proyek' : 'Tambah Proyek'} onClose={closeModal}>
        <form onSubmit={onSubmit} className="form grid2" id="project-form">
          <label className="field">Nama Proyek
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Pembangunan Rumah Type 45" required />
          </label>
          <label className="field">Lokasi
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Contoh: Bandung, Jawa Barat" />
          </label>
          <label className="field">Nama Klien
            <input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} placeholder="Contoh: PT Maju Jaya" />
          </label>
          <label className="field">Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Project['status'] })}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <label className="field full">Deskripsi
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Contoh: Proyek renovasi dan pembangunan ulang area depan..." />
          </label>
          {error && <p className="error full">{error}</p>}
          <div className="modal-footer full" style={{ padding: 0, border: 0, background: 'transparent' }}>
            <button type="button" className="btn btn-secondary" onClick={closeModal}>Batal</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Buat Proyek'}</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
