<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Laporan Found Items</title>

<style>

body{
font-family: Arial, Helvetica, sans-serif;
font-size:10px;
}

h2{
text-align:center;
margin-bottom:20px;
}

table{
width:100%;
border-collapse:collapse;
table-layout: fixed;
word-wrap: break-word;
}

table th{
background:#faca06;
border:1px solid #ddd;
padding:6px 4px;
font-size: 10px;
}

table td{
border:1px solid #ddd;
padding:6px 4px;
font-size: 10px;
}

</style>

</head>

<body>

<h2>Laporan Barang Ditemukan</h2>

<table>

<thead>

<tr>
<th>No</th>
<th>Nama Barang</th>
<th>Kategori</th>
<th>Lokasi</th>
<th>Tgl Ditemukan</th>
<th>Umur (Hari)</th>
<th>Kendaraan</th>
<th>Driver/Pelapor</th>
<th>NIK Pelapor</th>
<th>Jabatan</th>
<th>Status</th>
</tr>

</thead>

<tbody>

@foreach($items as $index => $item)

<tr>

<td>{{ $index+1 }}</td>
<td>{{ $item->item_name }}</td>
<td>{{ $item->category }}</td>
<td>{{ $item->found_location }}</td>
<td>{{ \Carbon\Carbon::parse($item->created_at)->format('d M Y') }}</td>
<td>{{ \Carbon\Carbon::parse($item->created_at)->diffInDays(now()) }} Hari</td>
<td>{{ $item->vehicle_number }}</td>
<td>{{ $item->pelapor_name ?? $item->driver_name }}</td>
<td>{{ $item->nik_pelapor ?? '-' }}</td>
<td>{{ $item->jabatan ?? '-' }}</td>
<td>{{ $item->status }}</td>

</tr>

@endforeach

</tbody>

</table>

</body>
</html>