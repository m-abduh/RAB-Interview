import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import type { Rab, RabCategory, RabItem } from '../types';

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
    setItemForm(item ? {
      name: item.name, unit: item.unit, volume: String(item.volume), unit_price: String(item.unit_price), notes: item.notes || '',
    } : { ...emptyItem });
    setError('');
    setItemOpen(true);
  };
  const closeItemModal = () => { setItemOpen(false); setActiveCatId(null); setEditingItem(null); setItemForm({ ...emptyItem }); setError(''); };

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await api.post(`/rabs/${rabId}/categories`, catForm);
      closeCategoryModal();
      await load();
    } catch (err: any) { setError(err.response?.data?.message || 'Gagal menyimpan kategori.'); }
    finally { setSaving(false); }
  };

  const deleteCategory = async (id: number) => {
    if (!confirm('Hapus kategori ini? Semua item di dalamnya akan terhapus.')) return;
    await api.delete(`/categories/${id}`);
    await load();
  };

  const saveItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeCatId) return;
    setSaving(true); setError('');
    try {
      const payload = { ...itemForm, volume: Number(itemForm.volume), unit_price: Number(itemForm.unit_price) };
      if (editingItem) await api.put(`/items/${editingItem.id}`, payload);
      else await api.post(`/categories/${activeCatId}/items`, payload);
      closeItemModal();
      await load();
    } catch (err: any) { setError(err.response?.data?.message || 'Gagal menyimpan item.'); }
    finally { setSaving(false); }
  };

  const deleteItem = async (id: number) => {
    if (!confirm('Hapus item ini?')) return;
    await api.delete(`/items/${id}`);
    await load();
  };

  if (!rab) return <Layout><div className="empty-state"><p>Memuat data RAB...</p></div></Layout>;

  const categories = rab.categories || [];
  const activeCategoryName = categories.find((c) => c.id === activeCatId)?.name;

  return (
    <Layout>
      <Link to={`/projects/${rab.project_id}`} className="back-link">← Kembali ke Proyek</Link>
      <div className="page-header">
        <div>
          <div className="eyebrow">Detail RAB</div>
          <h1>{rab.name}</h1>
          <p>Kelola kategori pekerjaan dan item anggaran biaya.</p>
        </div>
        <button className="btn btn-primary" onClick={openCategoryModal}>+ Tambah Kategori</button>
      </div>

      <div className="stats">
        <div className="stat"><div className="stat-label">Status</div><div className="stat-value" style={{ textTransform: 'capitalize' }}>{rab.status}</div></div>
        <div className="stat"><div className="stat-label">Periode</div><div className="stat-value" style={{ fontSize: '1rem' }}>{rab.period_start || rab.period_end ? `${rab.period_start || '-'} s/d ${rab.period_end || '-'}` : '-'}</div></div>
        <div className="stat"><div className="stat-label">Kategori</div><div className="stat-value">{categories.length}</div></div>
        <div className="stat"><div className="stat-label">Total Anggaran</div><div className="stat-value" style={{ color: '#2563eb' }}>Rp {fmt(rab.total)}</div></div>
      </div>

      {categories.length === 0 ? (
        <div className="empty-state">
          <h3>Belum ada kategori</h3>
          <p>Buat kategori pekerjaan terlebih dahulu, lalu tambahkan item anggaran di dalamnya.</p>
          <button className="btn btn-primary" onClick={openCategoryModal}>Buat Kategori</button>
        </div>
      ) : (
        categories.map((cat: RabCategory) => (
          <section key={cat.id} className="category-card">
            <div className="category-header">
              <div>
                <h3>{cat.name}</h3>
                <p>{(cat.items || []).length} item pekerjaan · Urutan {cat.sort_order}</p>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="category-total">Rp {fmt(cat.total)}</div>
                <button className="btn btn-primary btn-sm" onClick={() => openItemModal(cat.id)}>+ Tambah Item</button>
                <button className="btn btn-danger btn-sm" onClick={() => deleteCategory(cat.id)}>Hapus</button>
              </div>
            </div>
            <div className="category-body">
              {(cat.items || []).length === 0 ? (
                <div className="inline-empty">
                  <p>Belum ada item di kategori ini.</p>
                  <button className="btn btn-secondary btn-sm" onClick={() => openItemModal(cat.id)}>Tambah Item Pertama</button>
                </div>
              ) : (
                <div className="items-table-wrap">
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th>Uraian Pekerjaan</th>
                        <th>Satuan</th>
                        <th className="num">Volume</th>
                        <th className="num">Harga Satuan</th>
                        <th className="num">Subtotal</th>
                        <th style={{ textAlign: 'right' }}>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(cat.items || []).map((item: RabItem) => (
                        <tr key={item.id}>
                          <td>
                            <div style={{ fontWeight: 500 }}>{item.name}</div>
                            {item.notes && <div style={{ color: '#64748b', fontSize: '0.83rem', marginTop: 2 }}>{item.notes}</div>}
                          </td>
                          <td>{item.unit}</td>
                          <td className="num">{fmt(item.volume)}</td>
                          <td className="num">Rp {fmt(item.unit_price)}</td>
                          <td className="num" style={{ fontWeight: 600 }}>Rp {fmt(item.subtotal)}</td>
                          <td className="actions-cell">
                            <div className="table-actions">
                              <button className="btn btn-secondary btn-sm" onClick={() => openItemModal(cat.id, item)}>Edit</button>
                              <button className="btn btn-danger btn-sm" onClick={() => deleteItem(item.id)}>Hapus</button>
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
        ))
      )}

      <Modal open={catOpen} title="Tambah Kategori" onClose={closeCategoryModal}>
        <form onSubmit={addCategory} className="form grid2">
          <label className="field full">Nama Kategori
            <input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} placeholder="Contoh: Pekerjaan Pondasi" required />
          </label>
          <label className="field">Urutan Tampil
            <input type="number" min={0} value={catForm.sort_order} onChange={(e) => setCatForm({ ...catForm, sort_order: Number(e.target.value) })} placeholder="Contoh: 1" />
          </label>
          <div />
          {error && <p className="error full">{error}</p>}
          <div className="modal-footer full" style={{ padding: 0, border: 0, background: 'transparent' }}>
            <button type="button" className="btn btn-secondary" onClick={closeCategoryModal}>Batal</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Kategori'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={itemOpen} title={editingItem ? 'Edit Item Anggaran' : 'Tambah Item Anggaran'} onClose={closeItemModal} width="640px">
        <form onSubmit={saveItem} className="form grid2">
          {activeCategoryName && <p className="full" style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Kategori: <strong style={{ color: '#182230' }}>{activeCategoryName}</strong></p>}
          <label className="field full">Uraian Pekerjaan
            <input value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} placeholder="Contoh: Galian tanah pondasi" required />
          </label>
          <label className="field">Satuan
            <input value={itemForm.unit} onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })} placeholder="Contoh: m3" required />
          </label>
          <label className="field">Volume
            <input type="number" min="0" step="0.01" value={itemForm.volume} onChange={(e) => setItemForm({ ...itemForm, volume: e.target.value })} placeholder="Contoh: 12.5" required />
          </label>
          <label className="field">Harga Satuan (Rp)
            <input type="number" min="0" step="0.01" value={itemForm.unit_price} onChange={(e) => setItemForm({ ...itemForm, unit_price: e.target.value })} placeholder="Contoh: 150000" required />
          </label>
          <div className="field">
            <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#334155' }}>Estimasi Subtotal</span>
            <div style={{ padding: '11px 13px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, fontWeight: 600, color: '#2563eb' }}>
              Rp {fmt(Number(itemForm.volume || 0) * Number(itemForm.unit_price || 0))}
            </div>
          </div>
          <label className="field full">Catatan
            <textarea value={itemForm.notes} onChange={(e) => setItemForm({ ...itemForm, notes: e.target.value })} placeholder="Contoh: Termasuk upah dan bahan" />
          </label>
          {error && <p className="error full">{error}</p>}
          <div className="modal-footer full" style={{ padding: 0, border: 0, background: 'transparent' }}>
            <button type="button" className="btn btn-secondary" onClick={closeItemModal}>Batal</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Simpan Item'}</button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
