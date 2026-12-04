import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import type { Rab, RabCategory, RabItem } from '../types';
import { ui } from '../ui';

const emptyCat = { name: '', sort_order: 0 };
const emptyItem = { name: '', unit: '', volume: '', unit_price: '', notes: '' };

export default function RabDetailPage() {
  const { rabId } = useParams();
  const [rab, setRab] = useState<Rab | null>(null);
  const [catForm, setCatForm] = useState(emptyCat);
  const [itemForm, setItemForm] = useState({ ...emptyItem });
  const [catOpen, setCatOpen] = useState(false);
  const [itemOpen, setItemOpen] = useState(false);
  const [activeCatId, setActiveCatId] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<RabItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const { data } = await api.get<{ data: Rab }>(`/rabs/${rabId}`);
    setRab(data.data);
  };
  useEffect(() => { void load(); }, [rabId]);

  const fmt = (n?: number | string) => new Intl.NumberFormat('id-ID').format(Number(n) || 0);

  const openCategoryModal = () => { setCatForm(emptyCat); setError(''); setCatOpen(true); };
  const closeCategoryModal = () => { setCatOpen(false); setCatForm(emptyCat); setError(''); };
  const openItemModal = (categoryId: number, item?: RabItem) => {
    setActiveCatId(categoryId);
    setEditingItem(item || null);
    setItemForm(item ? { name: item.name, unit: item.unit, volume: String(item.volume), unit_price: String(item.unit_price), notes: item.notes || '' } : { ...emptyItem });
    setError(''); setItemOpen(true);
  };
  const closeItemModal = () => { setItemOpen(false); setActiveCatId(null); setEditingItem(null); setItemForm({ ...emptyItem }); setError(''); };

  const addCategory = async (e: FormEvent) => {
    e.preventDefault(); setSaving(true); setError('');
    try { await api.post(`/rabs/${rabId}/categories`, catForm); closeCategoryModal(); await load(); }
    catch (err: any) { setError(err.response?.data?.message || 'Gagal menyimpan kategori.'); }
    finally { setSaving(false); }
  };

  const deleteCategory = async (id: number) => { if (!confirm('Hapus kategori ini? Semua item di dalamnya akan terhapus.')) return; await api.delete(`/categories/${id}`); await load(); };

  const saveItem = async (e: FormEvent) => {
    e.preventDefault(); if (!activeCatId) return; setSaving(true); setError('');
    try {
      const payload = { ...itemForm, volume: Number(itemForm.volume), unit_price: Number(itemForm.unit_price) };
      if (editingItem) await api.put(`/items/${editingItem.id}`, payload);
      else await api.post(`/categories/${activeCatId}/items`, payload);
      closeItemModal(); await load();
    } catch (err: any) { setError(err.response?.data?.message || 'Gagal menyimpan item.'); }
    finally { setSaving(false); }
  };

  const deleteItem = async (id: number) => { if (!confirm('Hapus item ini?')) return; await api.delete(`/items/${id}`); await load(); };

  if (!rab) return <Layout><div className={ui.empty}><p className="m-0">Memuat data RAB...</p></div></Layout>;

  const categories = rab.categories || [];
  const activeCategoryName = categories.find((c) => c.id === activeCatId)?.name;

  return (
    <Layout>
      <Link to={`/projects/${rab.project_id}`} className={ui.backLink}>← Kembali ke Proyek</Link>
      <div className={ui.pageHeader}>
        <div>
          <div className={ui.eyebrow}>Detail RAB</div>
          <h1 className={ui.title}>{rab.name}</h1>
          <p className={ui.subtitle}>Kelola kategori pekerjaan dan item anggaran biaya.</p>
        </div>
        <button className={ui.btnPrimary} onClick={openCategoryModal}>+ Tambah Kategori</button>
      </div>

      <div className={ui.stats}>
        <div className={ui.stat}><div className={ui.statLabel}>Status</div><div className={`${ui.statValue} capitalize`}>{rab.status}</div></div>
        <div className={ui.stat}><div className={ui.statLabel}>Periode</div><div className={`${ui.statValue} text-base`}>{rab.period_start || rab.period_end ? `${rab.period_start || '-'} s/d ${rab.period_end || '-'}` : '-'}</div></div>
        <div className={ui.stat}><div className={ui.statLabel}>Kategori</div><div className={ui.statValue}>{categories.length}</div></div>
        <div className={ui.stat}><div className={ui.statLabel}>Total Anggaran</div><div className={`${ui.statValue} text-primary`}>Rp {fmt(rab.total)}</div></div>
      </div>

      {categories.length === 0 ? (
        <div className={ui.empty}>
          <h3 className={ui.emptyTitle}>Belum ada kategori</h3>
          <p className={ui.emptyText}>Buat kategori pekerjaan terlebih dahulu, lalu tambahkan item anggaran di dalamnya.</p>
          <button className={ui.btnPrimary} onClick={openCategoryModal}>Buat Kategori</button>
        </div>
      ) : categories.map((cat: RabCategory) => (
        <section key={cat.id} className="mb-5 overflow-hidden rounded-[14px] border border-line bg-surface shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
          <div className="flex items-start justify-between gap-4 border-b border-line bg-gradient-to-b from-white to-[#fbfdff] px-6 py-5 max-md:flex-col max-md:items-stretch">
            <div>
              <h3 className="m-0 text-xl font-semibold text-ink">{cat.name}</h3>
              <p className="mt-1 mb-0 text-[0.9rem] text-muted">{(cat.items || []).length} item pekerjaan · Urutan {cat.sort_order}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="whitespace-nowrap text-[1.1rem] font-bold text-primary">Rp {fmt(cat.total)}</div>
              <button className={`${ui.btnPrimary} ${ui.btnSm}`} onClick={() => openItemModal(cat.id)}>+ Tambah Item</button>
              <button className={`${ui.btnDanger} ${ui.btnSm}`} onClick={() => deleteCategory(cat.id)}>Hapus</button>
            </div>
          </div>
          <div className="p-6 max-md:px-4">
            {(cat.items || []).length === 0 ? (
              <div className="rounded-[10px] border border-dashed border-slate-300 bg-surface-alt p-8 text-center text-muted">
                <p className="m-0 mb-3">Belum ada item di kategori ini.</p>
                <button className={`${ui.btnSecondary} ${ui.btnSm}`} onClick={() => openItemModal(cat.id)}>Tambah Item Pertama</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[0.92rem]">
                  <thead>
                    <tr className="bg-surface-alt text-left text-[0.78rem] font-semibold uppercase tracking-[0.04em] text-muted">
                      <th className="border-b border-line p-3">Uraian Pekerjaan</th>
                      <th className="border-b border-line p-3">Satuan</th>
                      <th className="border-b border-line p-3 text-right">Volume</th>
                      <th className="border-b border-line p-3 text-right">Harga Satuan</th>
                      <th className="border-b border-line p-3 text-right">Subtotal</th>
                      <th className="border-b border-line p-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(cat.items || []).map((item: RabItem) => (
                      <tr key={item.id} className="last:[&>td]:border-b-0">
                        <td className="border-b border-slate-100 p-3 align-middle">
                          <div className="font-medium text-ink">{item.name}</div>
                          {item.notes && <div className="mt-0.5 text-[0.83rem] text-muted">{item.notes}</div>}
                        </td>
                        <td className="border-b border-slate-100 p-3 align-middle">{item.unit}</td>
                        <td className="border-b border-slate-100 p-3 text-right align-middle tabular-nums">{fmt(item.volume)}</td>
                        <td className="border-b border-slate-100 p-3 text-right align-middle tabular-nums">Rp {fmt(item.unit_price)}</td>
                        <td className="border-b border-slate-100 p-3 text-right align-middle font-semibold tabular-nums">Rp {fmt(item.subtotal)}</td>
                        <td className="border-b border-slate-100 p-3 align-middle">
                          <div className="flex justify-end gap-2">
                            <button className={`${ui.btnSecondary} ${ui.btnSm}`} onClick={() => openItemModal(cat.id, item)}>Edit</button>
                            <button className={`${ui.btnDanger} ${ui.btnSm}`} onClick={() => deleteItem(item.id)}>Hapus</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      ))}

      <Modal open={catOpen} title="Tambah Kategori" onClose={closeCategoryModal}>
        <form onSubmit={addCategory} className={`${ui.form} ${ui.grid2}`}>
          <label className={`${ui.field} ${ui.full}`}>Nama Kategori
            <input className={ui.input} value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="Contoh: Pekerjaan Pondasi" required />
          </label>
          <label className={ui.field}>Urutan Tampil
            <input className={ui.input} type="number" min={0} value={catForm.sort_order} onChange={(e) => setCatForm({ ...catForm, sort_order: Number(e.target.value) })} placeholder="Contoh: 1" />
          </label>
          <div />
          {error && <p className={`${ui.error} ${ui.full}`}>{error}</p>}
          <div className={ui.modalActions}>
            <button type="button" className={ui.btnSecondary} onClick={closeCategoryModal}>Batal</button>
            <button type="submit" className={ui.btnPrimary} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Kategori'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={itemOpen} title={editingItem ? 'Edit Item Anggaran' : 'Tambah Item Anggaran'} onClose={closeItemModal} width="640px">
        <form onSubmit={saveItem} className={`${ui.form} ${ui.grid2}`}>
          {activeCategoryName && <p className={`${ui.full} m-0 text-[0.9rem] text-muted`}>Kategori: <strong className="text-ink">{activeCategoryName}</strong></p>}
          <label className={`${ui.field} ${ui.full}`}>Uraian Pekerjaan
            <input className={ui.input} value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} placeholder="Contoh: Galian tanah pondasi" required />
          </label>
          <label className={ui.field}>Satuan
            <input className={ui.input} value={itemForm.unit} onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })} placeholder="Contoh: m3" required />
          </label>
          <label className={ui.field}>Volume
            <input className={ui.input} type="number" min="0" step="0.01" value={itemForm.volume} onChange={(e) => setItemForm({ ...itemForm, volume: e.target.value })} placeholder="Contoh: 12.5" required />
          </label>
          <label className={ui.field}>Harga Satuan (Rp)
            <input className={ui.input} type="number" min="0" step="0.01" value={itemForm.unit_price} onChange={(e) => setItemForm({ ...itemForm, unit_price: e.target.value })} placeholder="Contoh: 150000" required />
          </label>
          <div className={ui.field}>
            <span className="text-[0.9rem] font-medium text-slate-700">Estimasi Subtotal</span>
            <div className="rounded-[10px] border border-line bg-slate-50 px-[13px] py-[11px] font-semibold text-primary">Rp {fmt(Number(itemForm.volume || 0) * Number(itemForm.unit_price || 0))}</div>
          </div>
          <label className={`${ui.field} ${ui.full}`}>Catatan
            <textarea className={`${ui.input} ${ui.textarea}`} value={itemForm.notes} onChange={(e) => setItemForm({ ...itemForm, notes: e.target.value })} placeholder="Contoh: Termasuk upah dan bahan" />
          </label>
          {error && <p className={`${ui.error} ${ui.full}`}>{error}</p>}
          <div className={ui.modalActions}>
            <button type="button" className={ui.btnSecondary} onClick={closeItemModal}>Batal</button>
            <button type="submit" className={ui.btnPrimary} disabled={saving}>{saving ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Simpan Item'}</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
