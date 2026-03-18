<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Invoice Pemberian Barang Hilang</title>
<style>
    body {
        font-family: Arial, Helvetica, sans-serif;
        font-size: 11px;
        color: #333;
    }
    .header {
        text-align: center;
        border-bottom: 2px solid #faca06;
        padding-bottom: 10px;
        margin-bottom: 20px;
    }
    .header h2 {
        margin: 0;
        color: #faca06;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    .header p {
        margin: 5px 0 0;
        font-size: 10px;
        color: #666;
    }
    .content-box {
        border: 1px solid #ddd;
        padding: 15px;
        margin-bottom: 20px;
        border-radius: 5px;
    }
    .content-box h3 {
        margin-top: 0;
        margin-bottom: 15px;
        border-bottom: 1px solid #eee;
        padding-bottom: 5px;
        color: #444;
    }
    table {
        width: 100%;
        border-collapse: collapse;
    }
    table td {
        padding: 8px 0;
        vertical-align: top;
    }
    .label {
        width: 150px;
        font-weight: bold;
        color: #555;
    }
    .colon {
        width: 20px;
        text-align: center;
    }
    .footer {
        margin-top: 40px;
        width: 100%;
    }
    .signature-area {
        width: 100%;
        display: table;
    }
    .signature-box {
        display: table-cell;
        width: 33.33%;
        text-align: center;
    }
    .signature-line {
        margin-top: 60px;
        border-bottom: 1px solid #000;
        width: 80%;
        display: inline-block;
    }
</style>
</head>
<body>

<div class="header">
    <h2>INVOICE PEMBERIAN BARANG HILANG (CANCELED)</h2>
    <p>Tanggal Cetak: {{ now()->format('d F Y H:i:s') }}</p>
</div>

<div class="content-box">
    <h3>Data Barang</h3>
    <table>
        <tr>
            <td class="label">Nama Barang</td><td class="colon">:</td><td>{{ $item->item_name }}</td>
        </tr>
        <tr>
            <td class="label">Kategori</td><td class="colon">:</td><td>{{ $item->category }}</td>
        </tr>
        <tr>
            <td class="label">Lokasi Ditemukan</td><td class="colon">:</td><td>{{ $item->found_location }}</td>
        </tr>
        <tr>
            <td class="label">Ditemukan Pada</td><td class="colon">:</td><td>{{ \Carbon\Carbon::parse($item->created_at)->format('d F Y') }}</td>
        </tr>
        <tr>
            <td class="label">Identitas Pelapor (Awal)</td><td class="colon">:</td>
            <td>
                {{ $item->pelapor_name ?? '-' }}
                @if($item->nik_pelapor || $item->driver_name)
                 (NIK: {{ $item->nik_pelapor ?? '-' }})
                @endif
            </td>
        </tr>
        <tr>
            <td class="label">Lama Barang (Umur)</td><td class="colon">:</td><td>{{ \Carbon\Carbon::parse($item->created_at)->diffInDays(now()) }} Hari</td>
        </tr>
    </table>
</div>

<div class="content-box">
    <h3>Data Penerima / Pemroses</h3>
    <table>
        <tr>
            <td class="label">Nama CS Input (Awal)</td><td class="colon">:</td><td>{{ $item->cs_input_name ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Nama CS Claim</td><td class="colon">:</td><td>{{ $cs_claim_name }}</td>
        </tr>
        <tr>
            <td class="label">Nomor HP Pelapor</td><td class="colon">:</td><td>{{ $hp_pelapor }}</td>
        </tr>
    </table>
</div>

<div class="footer">
    <div class="signature-area">
        <div class="signature-box">
            <p>Petugas CS Claim</p>
            <div class="signature-line"></div>
            <p>({{ $cs_claim_name }})</p>
        </div>
        <div class="signature-box">
            <p>Mengetahui</p>
            <div class="signature-line"></div>
            <p>( ................................. )</p>
        </div>
        <div class="signature-box">
            <p>Penerima / Pelapor</p>
            <div class="signature-line"></div>
            <p>( ................................. )</p>
        </div>
    </div>
</div>

</body>
</html>
