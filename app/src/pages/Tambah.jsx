import { useState } from 'react'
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
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const ubah = (e) => {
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
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />

      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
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

      <button type="submit" disabled={menyimpan}>
        {menyimpan ? 'Menyimpan...' : 'Simpan'}
      </button>
    </form>
  )
}