import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import type { Project } from '../types';
import { ui } from '../ui';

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

  const badgeClass = (s: Project['status']) => s === 'active' ? ui.badgeActive : s === 'completed' ? ui.badgeCompleted : ui.badgeDraft;

  return (
    <Layout>
      <div className={ui.pageHeader}>
        <div>
          <div className={ui.eyebrow}>Manajemen Proyek</div>
          <h1 className={ui.title}>Proyek Konstruksi</h1>
          <p className={ui.subtitle}>Kelola proyek pembangunan, klien, dan RAB dalam satu tempat.</p>
        </div>
        <button className={ui.btnPrimary} onClick={openCreate}>+ Tambah Proyek</button>
      </div>

      {projects.length === 0 ? (
        <div className={ui.empty}>
          <h3 className={ui.emptyTitle}>Belum ada proyek</h3>
          <p className={ui.emptyText}>Mulai dengan membuat proyek konstruksi pertama Anda.</p>
          <button className={ui.btnPrimary} onClick={openCreate}>Buat Proyek</button>
        </div>
      ) : (
        <div className={ui.cardGrid}>
          {projects.map((p) => (
            <article key={p.id} className={ui.card}>
              <div className={ui.cardHeader}>
                <h3 className={ui.cardTitle}><Link to={`/projects/${p.id}`} className={ui.cardLink}>{p.name}</Link></h3>
                <span className={`${ui.badge} ${badgeClass(p.status)}`}>{p.status}</span>
              </div>
              <div className={ui.meta}>
                <div className={ui.metaRow}><span className={ui.metaLabel}>Klien</span><span className={ui.metaValue}>{p.client_name || '-'}</span></div>
                <div className={ui.metaRow}><span className={ui.metaLabel}>Lokasi</span><span className={ui.metaValue}>{p.location || '-'}</span></div>
                <div className={ui.metaRow}><span className={ui.metaLabel}>Jumlah RAB</span><span className={ui.metaValue}>{p.rabs_count ?? 0}</span></div>
              </div>
              {p.description && <p className="m-0 text-[0.9rem] text-muted">{p.description}</p>}
              <div className="mt-auto flex flex-wrap gap-2 pt-1">
                <Link to={`/projects/${p.id}`} className={`${ui.btnSecondary} ${ui.btnSm} no-underline hover:no-underline`}>Buka</Link>
                <button className={`${ui.btnSecondary} ${ui.btnSm}`} onClick={() => openEdit(p)}>Edit</button>
                <button className={`${ui.btnDanger} ${ui.btnSm}`} onClick={() => onDelete(p.id)}>Hapus</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={open} title={editingId ? 'Edit Proyek' : 'Tambah Proyek'} onClose={closeModal}>
        <form onSubmit={onSubmit} className={`${ui.form} ${ui.grid2}`}>
          <label className={ui.field}>Nama Proyek
            <input className={ui.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Pembangunan Rumah Type 45" required />
          </label>
          <label className={ui.field}>Lokasi
            <input className={ui.input} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Contoh: Bandung, Jawa Barat" />
          </label>
          <label className={ui.field}>Nama Klien
            <input className={ui.input} value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} placeholder="Contoh: PT Maju Jaya" />
          </label>
          <label className={ui.field}>Status
            <select className={ui.input} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Project['status'] })}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <label className={`${ui.field} ${ui.full}`}>Deskripsi
            <textarea className={`${ui.input} ${ui.textarea}`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Contoh: Proyek renovasi dan pembangunan ulang area depan..." />
          </label>
          {error && <p className={`${ui.error} ${ui.full}`}>{error}</p>}
          <div className={ui.modalActions}>
            <button type="button" className={ui.btnSecondary} onClick={closeModal}>Batal</button>
            <button type="submit" className={ui.btnPrimary} disabled={saving}>{saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Buat Proyek'}</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
