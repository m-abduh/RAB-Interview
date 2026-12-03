import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import type { Rab, RabCategory, RabItem } from '../types';

const emptyCat = { name: '', sort_order: 0 };
const emptyItem = { name: '', unit: '', volume: 0, unit_price: 0, notes: '' };

export default function RabDetailPage() {
  const { rabId } = useParams();
  const [rab, setRab] = useState<Rab | null>(null);
  const [catForm, setCatForm] = useState(emptyCat);
  const [itemForm, setItemForm] = useState(emptyItem);
  const [activeCat, setActiveCat] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<number | null>(null);

  const load = async () => {
    const { data } = await api.get<{ data: Rab }>(`/rabs/${rabId}`);
    setRab(data.data);
  };
  useEffect(() => { void load(); }, [rabId]);

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    await api.post(`/rabs/${rabId}/categories`, catForm);
    setCatForm(emptyCat);
    await load();
  };

  const deleteCategory = async (id: number) => {
    if (!confirm('Hapus kategori?')) return;
    await api.delete(`/categories/${id}`);
    await load();
  };

  const saveItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeCat) return;
    if (editingItem) await api.put(`/items/${editingItem}`, itemForm);
    else await api.post(`/categories/${activeCat}/items`, itemForm);
    setItemForm(emptyItem); setEditingItem(null); await load();
  };

  const deleteItem = async (id: number) => {
    if (!confirm('Hapus item?')) return;
    await api.delete(`/items/${id}`);
    await load();
  };

  if (!rab) return <Layout><p>Loading...</p></Layout>;
  const fmt = (n?: number) => new Intl.NumberFormat('id-ID').format(n || 0);

  return (
    <Layout>
      <p><Link to={`/projects/${rab.project_id}`}>← Project</Link></p>
      <h1>{rab.name}</h1>
      <p>Status: {rab.status} | Periode: {rab.period || '-'} | Total: Rp {fmt(rab.total)}</p>

      <div className="card">
        <h3>Tambah Kategori</h3>
        <form onSubmit={addCategory} className="form grid2">
          <label>Nama<input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required /></label>
          <label>Urutan<input type="number" value={catForm.sort_order} onChange={(e) => setCatForm({ ...catForm, sort_order: Number(e.target.value) })} /></label>
          <div className="full"><button type="submit">Tambah Kategori</button></div>
        </form>
      </div>

      {(rab.categories || []).map((cat: RabCategory) => (
        <div key={cat.id} className="card">
          <div className="row-between">
            <h3>{cat.name} <small>(Rp {fmt(cat.total)})</small></h3>
            <div className="actions">
              <button onClick={() => { setActiveCat(cat.id); setEditingItem(null); setItemForm(emptyItem); }}>Tambah Item</button>
              <button className="danger" onClick={() => deleteCategory(cat.id)}>Hapus Kategori</button>
            </div>
          </div>

          {activeCat === cat.id && (
            <form onSubmit={saveItem} className="form grid2">
              <label>Uraian<input value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required /></label>
              <label>Satuan<input value={itemForm.unit} onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })} required /></label>
              <label>Volume<input type="number" step="0.01" value={itemForm.volume} onChange={(e) => setItemForm({ ...itemForm, volume: Number(e.target.value) })} required /></label>
              <label>Harga Satuan<input type="number" step="0.01" value={itemForm.unit_price} onChange={(e) => setItemForm({ ...itemForm, unit_price: Number(e.target.value) })} required /></label>
              <label className="full">Catatan<input value={itemForm.notes || ''} onChange={(e) => setItemForm({ ...itemForm, notes: e.target.value })} /></label>
              <div className="actions full">
                <button type="submit">{editingItem ? 'Update' : 'Simpan'} Item</button>
                <button type="button" className="secondary" onClick={() => { setActiveCat(null); setEditingItem(null); setItemForm(emptyItem); }}>Batal</button>
              </div>
            </form>
          )}

          <table>
            <thead><tr><th>Uraian</th><th>Satuan</th><th>Volume</th><th>Harga</th><th>Subtotal</th><th>Aksi</th></tr></thead>
            <tbody>
              {(cat.items || []).map((item: RabItem) => (
                <tr key={item.id}>
                  <td>{item.name}</td><td>{item.unit}</td><td>{item.volume}</td><td>Rp {fmt(Number(item.unit_price))}</td><td>Rp {fmt(item.subtotal)}</td>
                  <td className="actions">
                    <button onClick={() => { setActiveCat(cat.id); setEditingItem(item.id); setItemForm({ name: item.name, unit: item.unit, volume: Number(item.volume), unit_price: Number(item.unit_price), notes: item.notes || '' }); }}>Edit</button>
                    <button className="danger" onClick={() => deleteItem(item.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {(cat.items || []).length === 0 && <tr><td colSpan={6}>Belum ada item.</td></tr>}
            </tbody>
          </table>
        </div>
      ))}
    </Layout>
  );
}
