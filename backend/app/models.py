from sqlalchemy import CheckConstraint, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(40), unique=True)

    barang: Mapped[list["Barang"]] = relationship(
        back_populates="kategori"
    )


class Barang(Base):
    __tablename__ = "barang"

    __table_args__ = (
        CheckConstraint("jumlah >= 1", name="ck_barang_jumlah"),
        CheckConstraint(
            "kondisi IN ('baik', 'perlu servis', 'rusak')",
            name="ck_barang_kondisi",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id"))
    judul: Mapped[str] = mapped_column(String(120))
    kode_alat: Mapped[str] = mapped_column(String(30), unique=True)
    jumlah: Mapped[int]
    kondisi: Mapped[str] = mapped_column(String(20))

    kategori: Mapped["Kategori"] = relationship(
        back_populates="barang"
    )
