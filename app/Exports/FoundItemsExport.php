<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class FoundItemsExport implements FromCollection, WithHeadings, WithMapping
{
    protected $items;

    public function __construct($items)
    {
        $this->items = $items;
    }

    public function collection()
    {
        return $this->items;   // pakai data yang sudah difilter dari controller
    }

    public function headings(): array
    {
        return [
            'ID',
            'Nama Barang',
            'Kategori',
            'Lokasi Ditemukan',
            'Tanggal Ditemukan',
            'Umur (Hari)',
            'No. Kendaraan',
            'Pelapor',
            'NIK Pelapor',
            'Jabatan',
            'Status',
            'Nama Customer',
            'Nama CS',
            'Tanggal Claim',
            'Bukti Foto'
        ];
    }

    public function map($item): array
    {
        return [
            $item->id,
            $item->item_name,
            $item->category,
            $item->found_location,
            $item->created_at->format('d/m/Y'),
            \Carbon\Carbon::parse($item->created_at)->diffInDays(now()) . ' Hari',
            $item->vehicle_number,
            $item->pelapor_name,
            $item->nik_pelapor ? $item->nik_pelapor : '-',
            $item->jabatan ? $item->jabatan : '-',
            $item->status,
            $item->claim?->customer_name ?? '-',
            $item->claim?->cs_name ?? '-',
            $item->claim?->claim_date ? \Carbon\Carbon::parse($item->claim->claim_date)->format('d/m/Y') : '-',
            $item->claim?->proof_photo ? 'Ada' : '-'
        ];
    }
}