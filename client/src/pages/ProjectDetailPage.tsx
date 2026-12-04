import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import type { Project, Rab } from '../types';
import { ui } from '../ui';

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

  if (!project) return <Layout><div className={ui.empty}><p className="m-0">Memuat data proyek...</p></div></Layout>;

  const rabs = project.rabs || [];
  const badgeClass = (s: Rab['status']) => s === 'approved' ? ui.badgeActive : s === 'archived' ? ui.badgeCompleted : ui.badgeDraft;

  return (
    <Layout>
      <Link to="/projects" className={ui.backLink}>← Kembali ke Proyek</Link>
      <div className={ui.pageHeader}>
        <div>
          <div className={ui.eyebrow}>Detail Proyek</div>
          <h1 className={ui.title}>{project.name}</h1>
          <p className={ui.subtitle}>{project.client_name || 'Klien belum diisi'} · {project.location || 'Lokasi belum diisi'}</p>
        </div>
        <button className={ui.btnPrimary} onClick={openCreate}>+ Tambah RAB</button>
      </div>

      <div className={ui.stats}>
        <div className={ui.stat}><div className={ui.statLabel}>Status</div><div className={`${ui.statValue} capitalize`}>{project.status}</div></div>
        <div className={ui.stat}><div className={ui.statLabel}>Total RAB</div><div className={ui.statValue}>{rabs.length}</div></div>
        <div className={ui.stat}><div className={ui.statLabel}>Klien</div><div className={`${ui.statValue} text-[1.1rem]`}>{project.client_name || '-'}</div></div>
      </div>

      <div className={ui.section}>
        <div>
          <h2 className={ui.sectionTitle}>Daftar RAB</h2>
          <p className={ui.sectionText}>Rencana Anggaran Biaya untuk proyek ini.</p>
        </div>
      </div>

      {rabs.length === 0 ? (
        <div className={ui.empty}>
          <h3 className={ui.emptyTitle}>Belum ada RAB</h3>
          <p className={ui.emptyText}>Buat RAB untuk mulai menyusun anggaran proyek.</p>
          <button className={ui.btnPrimary} onClick={openCreate}>Buat RAB</button>
        </div>
      ) : (
        <div className={ui.cardGrid}>
          {rabs.map((r) => (
            <article key={r.id} className={ui.card}>
              <div className={ui.cardHeader}>
                <h3 className={ui.cardTitle}><Link to={`/rabs/${r.id}`} className={ui.cardLink}>{r.name}</Link></h3>
                <span className={`${ui.badge} ${badgeClass(r.status)}`}>{r.status}</span>
              </div>
              <div className={ui.meta}>
                <div className={ui.metaRow}><span className={ui.metaLabel}>Mulai</span><span className={ui.metaValue}>{r.period_start || '-'}</span></div>
                <div className={ui.metaRow}><span className={ui.metaLabel}>Selesai</span><span className={ui.metaValue}>{r.period_end || '-'}</span></div>
                <div className={ui.metaRow}><span className={ui.metaLabel}>Catatan</span><span className={ui.metaValue}>{r.notes || '-'}</span></div>
              </div>
              <div className="mt-auto flex flex-wrap gap-2 pt-1">
                <Link to={`/rabs/${r.id}`} className={`${ui.btnSecondary} ${ui.btnSm} no-underline hover:no-underline`}>Buka Detail</Link>
                <button className={`${ui.btnSecondary} ${ui.btnSm}`} onClick={() => openEdit(r)}>Edit</button>
                <button className={`${ui.btnDanger} ${ui.btnSm}`} onClick={() => onDelete(r.id)}>Hapus</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={open} title={editingId ? 'Edit RAB' : 'Tambah RAB'} onClose={closeModal}>
        <form onSubmit={onSubmit} className={`${ui.form} ${ui.grid2}`}>
          <label className={`${ui.field} ${ui.full}`}>Nama RAB
            <input className={ui.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: RAB Struktur Bangunan" required />
          </label>
          <label className={ui.field}>Tanggal Mulai
            <input className={ui.input} type="date" value={form.period_start} onChange={(e) => setForm({ ...form, period_start: e.target.value })} />
          </label>
          <label className={ui.field}>Tanggal Selesai
            <input className={ui.input} type="date" value={form.period_end} onChange={(e) => setForm({ ...form, period_end: e.target.value })} />
          </label>
          <label className={ui.field}>Status
            <select className={ui.input} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Rab['status'] })}>
              <option value="draft">Draft</option>
              <option value="approved">Approved</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <div />
          <label className={`${ui.field} ${ui.full}`}>Catatan
            <textarea className={`${ui.input} ${ui.textarea}`} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Contoh: Estimasi awal untuk pekerjaan pondasi dan struktur..." />
          </label>
          {error && <p className={`${ui.error} ${ui.full}`}>{error}</p>}
          <div className={ui.modalActions}>
            <button type="button" className={ui.btnSecondary} onClick={closeModal}>Batal</button>
            <button type="submit" className={ui.btnPrimary} disabled={saving}>{saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Buat RAB'}</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
