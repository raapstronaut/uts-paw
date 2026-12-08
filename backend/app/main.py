from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .ai import SaranKategoriIn, SaranKategoriOut, saran_kategori
from .database import get_db
from .models import Barang, Kategori

app = FastAPI(title="API Inventaris Laboratorium")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nama: str


class BarangIn(BaseModel):
    judul: str = Field(min_length=2, max_length=120)
    kategori: str = Field(min_length=1, max_length=40)
    kodeAlat: str = Field(min_length=1, max_length=30)
    jumlah: int = Field(ge=1)
    kondisi: Literal["baik", "perlu servis", "rusak"]


class BarangOut(BarangIn):
    id: int


def hasil_barang(barang: Barang) -> BarangOut:
    return BarangOut(
        id=barang.id,
        judul=barang.judul,
        kategori=barang.kategori.nama,
        kodeAlat=barang.kode_alat,
        jumlah=barang.jumlah,
        kondisi=barang.kondisi,
    )


def cari_kategori(nama: str, db: Session) -> Kategori:
    kategori = db.scalar(
        select(Kategori).where(Kategori.nama == nama.strip())
    )

    if kategori is None:
        raise HTTPException(422, "Kategori tidak valid")

    return kategori


def cari_barang(id: int, db: Session) -> Barang:
    barang = db.get(Barang, id)

    if barang is None:
        raise HTTPException(404, "Barang tidak ditemukan")

    return barang


def simpan(db: Session):
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Kode alat sudah digunakan")


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: DB):
    return db.scalars(
        select(Kategori).order_by(Kategori.nama)
    ).all()


@app.get("/barang", response_model=list[BarangOut])
def daftar_barang(db: DB):
    items = db.scalars(
        select(Barang).order_by(Barang.id)
    ).all()

    return [hasil_barang(item) for item in items]


@app.get("/barang/{id}", response_model=BarangOut)
def detail_barang(id: int, db: DB):
    return hasil_barang(cari_barang(id, db))


@app.post("/barang", response_model=BarangOut, status_code=201)
def tambah_barang(data: BarangIn, db: DB):
    kategori = cari_kategori(data.kategori, db)

    barang = Barang(
        judul=data.judul.strip(),
        kategori_id=kategori.id,
        kode_alat=data.kodeAlat.strip(),
        jumlah=data.jumlah,
        kondisi=data.kondisi,
    )

    db.add(barang)
    simpan(db)
    db.refresh(barang)

    return hasil_barang(barang)


@app.put("/barang/{id}", response_model=BarangOut)
def ubah_barang(id: int, data: BarangIn, db: DB):
    barang = cari_barang(id, db)
    kategori = cari_kategori(data.kategori, db)

    barang.judul = data.judul.strip()
    barang.kategori_id = kategori.id
    barang.kode_alat = data.kodeAlat.strip()
    barang.jumlah = data.jumlah
    barang.kondisi = data.kondisi

    simpan(db)
    db.refresh(barang)

    return hasil_barang(barang)


@app.delete("/barang/{id}", status_code=204)
def hapus_barang(id: int, db: DB):
    barang = cari_barang(id, db)

    db.delete(barang)
    db.commit()

@app.post("/ai/saran-kategori", response_model=SaranKategoriOut)
async def rekomendasi_kategori(data: SaranKategoriIn, db: DB):
    kategori = list(
        db.scalars(select(Kategori.nama).order_by(Kategori.nama)).all()
    )

    if not kategori:
        raise HTTPException(503, "Kategori belum tersedia")

    db.rollback()

    return await saran_kategori(data.judul, kategori)
