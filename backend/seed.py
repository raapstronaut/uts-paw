import json
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Barang, Kategori

path = Path(__file__).resolve().parent.parent / "app/public/data/koleksi.json"
data = json.loads(path.read_text(encoding="utf-8"))

with Session(engine) as db:
    for item in data:
        kategori = db.scalar(
            select(Kategori).where(Kategori.nama == item["kategori"].strip())
        )

        if kategori is None:
            kategori = Kategori(nama=item["kategori"].strip())
            db.add(kategori)
            db.flush()

        barang = db.scalar(
            select(Barang).where(Barang.kode_alat == item["kodeAlat"])
        )

        if barang is None:
            db.add(
                Barang(
                    kategori_id=kategori.id,
                    judul=item["judul"],
                    kode_alat=item["kodeAlat"],
                    jumlah=item["jumlah"],
                    kondisi=item["kondisi"],
                )
            )

    db.commit()

    print("Jumlah kategori:", len(db.scalars(select(Kategori)).all()))
    print("Jumlah barang:", len(db.scalars(select(Barang)).all()))