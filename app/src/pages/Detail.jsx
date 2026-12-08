import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'

export default function Detail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items, loading, error, hapus } = useKoleksi()
  const [galat, setGalat] = useState('')
  const [menghapus, setMenghapus] = useState(false)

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

  const konfirmasiHapus = async () => {
    if (!window.confirm(`Hapus "${item.judul}"?`)) return

    setGalat('')
    setMenghapus(true)

    try {
      await hapus(item.id)
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMenghapus(false)
    }
  }

  return (
    <section>
      <h1>{item.judul}</h1>

      <dl>
        <dt>Kategori</dt>
        <dd>{item.kategori}</dd>
        <dt>Kode Alat</dt>
        <dd>{item.kodeAlat}</dd>
        <dt>Jumlah</dt>
        <dd>{item.jumlah}</dd>
        <dt>Kondisi</dt>
        <dd>{item.kondisi}</dd>
      </dl>

      {galat && <p role="alert">{galat}</p>}

      <div className="aksi">
        <button type="button" onClick={konfirmasiHapus} disabled={menghapus}>
          {menghapus ? 'Menghapus...' : 'Hapus'}
        </button>

        <Link to={`/koleksi/${item.id}/edit`}>Edit</Link>
        <Link to="/koleksi">Kembali</Link>
      </div>
    </section>
  )
}