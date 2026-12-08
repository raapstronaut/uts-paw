import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001'

async function request(path, options) {
  const res = await fetch(`${API}${path}`, options)

  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(
      typeof data?.detail === 'string'
        ? data.detail
        : `Permintaan gagal (status ${res.status})`
    )
  }

  if (res.status === 204) return
  return res.json()
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function muat() {
      try {
        setItems(await request('/barang'))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    muat()
  }, [])

  async function saranKategori(judul, signal) {
    return request('/ai/saran-kategori', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ judul }),
      signal,
    })
  }

  async function tambah(item) {
    const baru = await request('/barang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    })

    setItems(lama => [...lama, baru])
  }

  async function ubah(id, item) {
    const hasil = await request(`/barang/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    })

    setItems(lama => lama.map(i => i.id === id ? hasil : i))
  }

  async function hapus(id) {
    await request(`/barang/${id}`, {
      method: 'DELETE',
    })

    setItems(lama => lama.filter(item => item.id !== id))
  }

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, ubah, hapus, saranKategori }}>
      {children}
    </KoleksiContext.Provider>
  )
}