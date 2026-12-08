import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

function FormEdit({ item, ubah }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    judul: item.judul,
    kategori: item.kategori,
    kodeAlat: item.kodeAlat,
    jumlah: item.jumlah,
    kondisi: item.kondisi,
  })
  const [galat, setGalat] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const ganti = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const simpan = async (e) => {
    e.preventDefault()
    setGalat('')

    if (form.judul.trim().length < 2) {
      setGalat('Judul wajib diisi, minimal 2 karakter.')
      return
    }

    if (!form.kodeAlat.trim()) {
      setGalat('Kode alat wajib diisi.')
      return
    }

    const jumlah = Number(form.jumlah)

    if (!Number.isInteger(jumlah) || jumlah < 1) {
      setGalat('Jumlah barang minimal 1 dan harus bilangan bulat.')
      return
    }

    setMenyimpan(true)

    try {
      await ubah(item.id, {
        ...form,
        judul: form.judul.trim(),
        kodeAlat: form.kodeAlat.trim(),
        jumlah,
      })

      navigate(`/koleksi/${item.id}`)
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Edit Barang Laboratorium</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ganti} />

      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ganti}>
        <option>Perangkat LAB</option>
        <option>Perangkat Praktikum</option>
      </select>

      <label htmlFor="kodeAlat">Kode Alat</label>
      <input id="kodeAlat" name="kodeAlat" value={form.kodeAlat} onChange={ganti} />

      <label htmlFor="jumlah">Jumlah</label>
      <input id="jumlah" name="jumlah" type="number" min="1" step="1" value={form.jumlah} onChange={ganti} />

      <label htmlFor="kondisi">Kondisi</label>
      <select id="kondisi" name="kondisi" value={form.kondisi} onChange={ganti}>
        <option value="baik">Baik</option>
        <option value="perlu servis">Perlu Servis</option>
        <option value="rusak">Rusak</option>
      </select>

      <button type="submit" disabled={menyimpan}>
        {menyimpan ? 'Menyimpan...' : 'Simpan Perubahan'}
      </button>

      <Link to={`/koleksi/${item.id}`}>Batal</Link>
    </form>
  )
}

export default function Edit() {
  const { id } = useParams()
  const { items, loading, error, ubah } = useKoleksi()

  const item = items.find(i => String(i.id) === id)

  if (loading) return <p>Memuat data...</p>
  if (error) return <p role="alert">Gagal memuat: {error}</p>

  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link to="/koleksi">Kembali ke koleksi</Link>
      </section>
    )
  }

  return <FormEdit key={item.id} item={item} ubah={ubah} />
}
