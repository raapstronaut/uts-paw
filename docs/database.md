# Rancangan Database Inventaris Laboratorium

Nama: Muhamad Rafi Ilham
NIM: 123140173
Kelas: RB

## Tabel kategori

| Kolom | Tipe Data | Constraint |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| nama | VARCHAR(40) | NOT NULL, UNIQUE |

## Tabel barang

| Kolom | Tipe Data | Constraint |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| kategori_id | INTEGER | NOT NULL, FOREIGN KEY |
| judul | VARCHAR(120) | NOT NULL |
| kode_alat | VARCHAR(30) | NOT NULL, UNIQUE |
| jumlah | INTEGER | NOT NULL, CHECK (jumlah >= 1) |
| kondisi | VARCHAR(20) | NOT NULL, CHECK (kondisi IN ('baik', 'perlu servis', 'rusak')) |

## Relasi

Tabel kategori dan barang memiliki relasi one-to-many.
Satu kategori dapat memiliki banyak barang, sedangkan setiap
barang memiliki satu kategori.

Foreign key barang.kategori_id mengacu pada kategori.id.

## ERD

```mermaid
erDiagram
    KATEGORI ||--o{ BARANG : memiliki
    KATEGORI {
        int id PK
        varchar nama UK
    }
    BARANG {
        int id PK
        int kategori_id FK
        varchar judul
        varchar kode_alat UK
        int jumlah
        varchar kondisi
    }
```
