import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import type { Project, Rab } from '../types';

const empty = { name: '', period_start: '', period_end: '', notes: '', status: 'draft' as Rab['status'] };

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await api.get<{ data: Project }>(`/projects/${projectId}`);
    setProject(data.data);
  };

  useEffect(() => { void load(); }, [projectId]);

  const closeModal = () => { setOpen(false); setEditingId(null); setForm(empty); setError(''); };
  const openCreate = () => { setForm(empty); setEditingId(null); setError(''); setOpen(true); };
  const openEdit = (r: Rab) => {
    setEditingId(r.id);
    setForm({ name: r.name, period_start: r.period_start || '', period_end: r.period_end || '', notes: r.notes || '', status: r.status });
    setError('');
    setOpen(true);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingId) await api.put(`/rabs/${editingId}`, form);
      else await api.post(`/projects/${projectId}/rabs`, form);
      closeModal();
      await load();
    } catch (err: any) { setError(err.response?.data?.message || 'Gagal menyimpan RAB.'); }
    finally { setSaving(false); }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Hapus RAB ini? Semua kategori dan item di dalamnya akan terhapus.')) return;
    await api.delete(`/rabs/${id}`);
    await load();
  };

  if (!project) return <Layout><div className="empty-state"><p>Memuat data proyek...</p></div></Layout>;

  const rabs = project.rabs || [];

  return (
    <Layout>
      <Link to="/projects" className="back-link">← Kembali ke Proyek</Link>
      <div className="page-header">
        <div>
          <div className="eyebrow">Detail Proyek</div>
          <h1>{project.name}</h1>
          <p>{project.client_name || 'Klien belum diisi'} · {project.location || 'Lokasi belum diisi'}</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Tambah RAB</button>
      </div>

      <div className="stats">
        <div className="stat"><div className="stat-label">Status</div><div className="stat-value" style={{ textTransform: 'capitalize' }}>{project.status}</div></div>
        <div className="stat"><div className="stat-label">Total RAB</div><div className="stat-value">{rabs.length}</div></div>
        <div className="stat"><div className="stat-label">Klien</div><div className="stat-value" style={{ fontSize: '1.1rem' }}>{project.client_name || '-'}</div></div>
      </div>

      <div className="section-title">
        <div>
          <h2>Daftar RAB</h2>
          <p>Rencana Anggaran Biaya untuk proyek ini.</p>
        </div>
      </div>

      {rabs.length === 0 ? (
        <div className="empty-state">
          <h3>Belum ada RAB</h3>
          <p>Buat RAB untuk mulai menyusun anggaran proyek.</p>
          <button className="btn btn-primary" onClick={openCreate}>Buat RAB</button>
        </div>
      ) : (
        <div className="card-grid">
          {rabs.map((r) => (
            <article key={r.id} className="item-card">
              <div className="item-card-header">
                <h3 className="item-card-title"><Link to={`/rabs/${r.id}`}>{r.name}</Link></h3>
                <span className={`badge badge-${r.status}`}>{r.status}</span>
              </div>
              <div className="item-card-meta">
                <div className="meta-row"><span className="meta-label">Mulai</span><span className="meta-value">{r.period_start || '-'}</span></div>
                <div className="meta-row"><span className="meta-label">Selesai</span><span className="meta-value">{r.period_end || '-'}</span></div>
                <div className="meta-row"><span className="meta-label">Catatan</span><span className="meta-value">{r.notes || '-'}</span></div>
              </div>
              <div className="item-card-footer">
                <Link to={`/rabs/${r.id}`} className="btn btn-secondary btn-sm">Buka Detail</Link>
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => onDelete(r.id)}>Hapus</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={open} title={editingId ? 'Edit RAB' : 'Tambah RAB'} onClose={closeModal}>
        <form onSubmit={onSubmit} className="form grid2">
          <label className="field full">Nama RAB
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: RAB Struktur Bangunan" required />
          </label>
          <label className="field">Tanggal Mulai
            <input type="date" value={form.period_start} onChange={(e) => setForm({ ...form, period_start: e.target.value })} />
          </label>
          <label className="field">Tanggal Selesai
            <input type="date" value={form.period_end} onChange={(e) => setForm({ ...form, period_end: e.target.value })} />
          </label>
          <label className="field">Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Rab['status'] })}>
              <option value="draft">Draft</option>
              <option value="approved">Approved</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <div />
          <label className="field full">Catatan
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Contoh: Estimasi awal untuk pekerjaan pondasi dan struktur..." />
          </label>
          {error && <p className="error full">{error}</p>}
          <div className="modal-footer full" style={{ padding: 0, border: 0, background: 'transparent' }}>
            <button type="button" className="btn btn-secondary" onClick={closeModal}>Batal</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Buat RAB'}</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
