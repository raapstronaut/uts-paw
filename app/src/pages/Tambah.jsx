
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const AWAL = {
  judul: '',
  kategori: 'Perangkat LAB',
  kodeAlat: '',
  jumlah: '1',
  kondisi: 'baik',
}

export default function Tambah() {
  const { tambah, saranKategori } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const [memuatAI, setMemuatAI] = useState(false)
  const [saranAI, setSaranAI] = useState(null)
  const [galatAI, setGalatAI] = useState('')
  const controller = useRef(null)

  useEffect(() => {
    return () => controller.current?.abort()
  }, [])

  const ubah = (e) => {
    const { name, value } = e.target

    if (name === 'judul') {
      setSaranAI(null)
      setGalatAI('')
    }

    setForm(lama => ({ ...lama, [name]: value }))
  }

  const mintaSaran = async () => {
    const judul = form.judul.trim()

    setGalatAI('')
    setSaranAI(null)

    if (judul.length < 2 || judul.length > 120) {
      setGalatAI('Judul harus terdiri dari 2 sampai 120 karakter.')
      return
    }

    const permintaan = new AbortController()
    controller.current = permintaan
    setMemuatAI(true)

    try {
      const hasil = await saranKategori(judul, permintaan.signal)

      if (permintaan.signal.aborted) return

      setSaranAI(hasil)

      if (hasil.keyakinan === 'tinggi') {
        setForm(lama => ({ ...lama, kategori: hasil.kategori }))
      }
    } catch (err) {
      if (!permintaan.signal.aborted) {
        setGalatAI(
          err instanceof TypeError
            ? 'Tidak dapat terhubung ke server.'
            : err.message
        )
      }
    } finally {
      if (controller.current === permintaan) {
        controller.current = null
        setMemuatAI(false)
      }
    }
  }

  const batalAI = () => {
    controller.current?.abort()
    controller.current = null
    setMemuatAI(false)
    setGalatAI('')
  }

  const simpan = async (e) => {
    e.preventDefault()
    setGalat('')

    if (memuatAI || menyimpan) return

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
      await tambah({
        ...form,
        judul: form.judul.trim(),
        kodeAlat: form.kodeAlat.trim(),
        jumlah,
      })

      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Barang Laboratorium</h1>

      <label htmlFor="judul">Judul</label>
      <input
        id="judul"
        name="judul"
        value={form.judul}
        onChange={ubah}
        disabled={memuatAI || menyimpan}
      />

      <div className="aksi-ai">
        <button
          type="button"
          onClick={mintaSaran}
          disabled={memuatAI || menyimpan}
        >
          {memuatAI ? 'Memproses AI...' : 'Saran AI'}
        </button>

        {memuatAI && (
          <button type="button" onClick={batalAI}>
            Batal
          </button>
        )}
      </div>

      {memuatAI && <p role="status">AI sedang menganalisis kategori barang...</p>}

      {galatAI && <p role="alert">{galatAI}</p>}

      {saranAI && (
        <div className="hasil-ai" role="status">
          <strong>Saran AI: {saranAI.kategori}</strong>
          <p>{saranAI.alasan}</p>
          <p>Keyakinan: {saranAI.keyakinan}</p>
          <small>
            {saranAI.keyakinan === 'rendah'
              ? 'Keyakinan rendah. Silakan pilih kategori secara manual.'
              : 'Kategori telah disarankan oleh AI dan dapat dikoreksi.'}
          </small>
        </div>
      )}

      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select
        id="kategori"
        name="kategori"
        value={form.kategori}
        onChange={ubah}
        disabled={memuatAI || menyimpan}
      >
        <option>Perangkat LAB</option>
        <option>Perangkat Praktikum</option>
      </select>

      <label htmlFor="kodeAlat">Kode Alat</label>
      <input id="kodeAlat" name="kodeAlat" value={form.kodeAlat} onChange={ubah} />

      <label htmlFor="jumlah">Jumlah</label>
      <input id="jumlah" name="jumlah" type="number" min="1" step="1" value={form.jumlah} onChange={ubah} />

      <label htmlFor="kondisi">Kondisi</label>
      <select id="kondisi" name="kondisi" value={form.kondisi} onChange={ubah}>
        <option value="baik">Baik</option>
        <option value="perlu servis">Perlu Servis</option>
        <option value="rusak">Rusak</option>
      </select>

      <button type="submit" disabled={menyimpan || memuatAI}>
        {menyimpan ? 'Menyimpan...' : 'Simpan'}
      </button>
    </form>
  )
}
