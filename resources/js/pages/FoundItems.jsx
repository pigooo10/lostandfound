import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaFileAlt } from "react-icons/fa";
import bg from "../../images/background.png";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function FoundItems() {

    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [date, setDate] = useState("");
    const [status, setStatus] = useState("");

    // Role-based access
    const authUser = JSON.parse(localStorage.getItem("auth_user") || "{}");
    const isAdmin = authUser.role === "admin";
    const isManagement = authUser.role === "management";
    const canExport = isAdmin || isManagement;  // admin + management
    const canInput  = isAdmin || authUser.role === "user"; // admin + user

    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const [showModal, setShowModal] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [showPhotoModal, setShowPhotoModal] = useState(false);

    const [selectedItem, setSelectedItem] = useState(null);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [isCanceledForm, setIsCanceledForm] = useState(false);

    const [isResetMode, setIsResetMode] = useState(false);
    const [selectedResetIds, setSelectedResetIds] = useState([]);

    const [form, setForm] = useState({
        cs_name: "",
        customer_name: "",
        customer_phone: "",
        claim_date: "",
        proof_photo: null
    });

    // ==================== EXPORT DENGAN AXIOS (membawa auth header) ====================
    const handleExportExcel = () => {
        const params = `search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&date=${encodeURIComponent(date)}&status=${encodeURIComponent(status)}`;
        axios.get(`/api/export-excel?${params}`, { responseType: 'blob' })
            .then(res => {
                const url = window.URL.createObjectURL(new Blob([res.data]));
                const a = document.createElement('a');
                a.href = url;
                a.download = `laporan_found_items_${Date.now()}.xlsx`;
                a.click();
                window.URL.revokeObjectURL(url);
            })
            .catch(err => alert("❌ Gagal export Excel"));
    };

    const handleExportPdf = () => {
        const params = `search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&date=${encodeURIComponent(date)}&status=${encodeURIComponent(status)}`;
        axios.get(`/api/export-pdf?${params}`, { responseType: 'blob' })
            .then(res => {
                const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
                const a = document.createElement('a');
                a.href = url;
                a.download = `laporan_found_items_${Date.now()}.pdf`;
                a.click();
                window.URL.revokeObjectURL(url);
            })
            .catch(err => alert("❌ Gagal export PDF"));
    };
    // ====================================================================================

    useEffect(() => {
        fetchItems(1);
    }, []);

    const fetchItems = (page = 1) => {
        axios.get(`/api/found-items?page=${page}&search=${search}&category=${category}&date=${date}&status=${status}`)
            .then(res => {
                setItems(res.data.data);
                setCurrentPage(res.data.current_page);
                setLastPage(res.data.last_page);
            })
            .catch(err => {
                console.error("Fetch Items Error:", err);
                if (err.response && err.response.status === 401) {
                    alert("Akses ditolak. Sesi Anda sudah habis, silakan login kembali.");
                    localStorage.removeItem("auth_token");
                    localStorage.removeItem("auth_user");
                    window.location.href = "/login";
                } else if (err.response && err.response.status === 403) {
                    alert("Akses ditolak. Anda tidak memiliki izin admin.");
                } else {
                    alert("Gagal mengambil data found items: " + err.message);
                }
            });
    };

    // ==================== HAPUS SEMUA DATA ====================
    const handleDeleteAll = () => {
        if (!window.confirm("⚠️ YAKIN MAU HAPUS SEMUA DATA BARANG FOUND?\n\nSemua barang (Available + Claimed) akan dihapus PERMANEN.\nData tidak bisa dikembalikan lagi!\n\nKlik OK untuk melanjutkan.")) {
            return;
        }

        axios.delete("/api/found-items/all")
            .then(() => {
                alert("✅ Semua data found items berhasil dihapus!");
                setItems([]);
                setCurrentPage(1);
                setLastPage(1);
                fetchItems(1);
            })
            .catch(err => {
                console.log(err);
                alert("❌ Terjadi kesalahan saat menghapus semua data");
            });
    };
    // ========================================================

    // ==================== RESET BARANG ====================
    const handleResetItems = () => {
        if (selectedResetIds.length === 0) {
            alert("Pilih barang yang ingin direset terlebih dahulu.");
            return;
        }

        if (!window.confirm(`Yakin ingin mereset ${selectedResetIds.length} barang kembali menjadi Available?\nData claim akan dihapus.`)) {
            return;
        }

        axios.post("/api/found-items/reset", { item_ids: selectedResetIds })
            .then(() => {
                alert("✅ Barang berhasil direset menjadi Available!");
                setIsResetMode(false);
                setSelectedResetIds([]);
                fetchItems(currentPage);
            })
            .catch(err => {
                console.error(err);
                alert("❌ Terjadi kesalahan saat mereset barang");
            });
    };

    const toggleResetSelect = (id, status) => {
        if (status === 'Available') return; // Cannot reset available
        if (selectedResetIds.includes(id)) {
            setSelectedResetIds(selectedResetIds.filter(itemId => itemId !== id));
        } else {
            setSelectedResetIds([...selectedResetIds, id]);
        }
    };
    // ========================================================

    const openClaimModal = (item) => {
        setSelectedItem(item);
        setIsCanceledForm(item.status === "Canceled");
        setShowModal(true);
    };

    const closeModal = () => {
        setIsCanceledForm(false);
        setShowModal(false);
    };

    const openHistory = (item) => {
        setSelectedItem(item);
        setShowHistory(true);
    };

    const closeHistory = () => {
        setShowHistory(false);
    };

    const openPhotoModal = (photoUrl) => {
        setSelectedPhoto(photoUrl);
        setShowPhotoModal(true);
    };

    const closePhotoModal = () => {
        setShowPhotoModal(false);
        setSelectedPhoto(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("found_item_id", selectedItem.id);
        formData.append("cs_name", form.cs_name);
        formData.append("customer_phone", form.customer_phone);

        if (!isCanceledForm) {
            formData.append("customer_name", form.customer_name);
            formData.append("claim_date", form.claim_date);
            if (form.proof_photo) {
                formData.append("proof_photo", form.proof_photo);
            }
        } else {
            // mode invoice: Isi default agar lolos validasi database backend
            formData.append("customer_name", "Umum"); 
            const today = new Date().toISOString().split('T')[0];
            formData.append("claim_date", today);
        }

        if (isCanceledForm) {
            // 1. Simpan ke database claim dulu
            axios.post("/api/claim", formData)
                .then(() => {
                    // 2. Jika sukses tersimpan, download PDF
                    const url = `/api/invoice-canceled/${selectedItem.id}?cs_claim_name=${encodeURIComponent(form.cs_name)}&hp_pelapor=${encodeURIComponent(form.customer_phone)}`;
                    
                    axios.get(url, { responseType: 'blob' })
                        .then(res => {
                            const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
                            const a = document.createElement('a');
                            a.href = blobUrl;
                            
                            let sanitizedPhone = form.customer_phone.replace(/[^A-Za-z0-9\-]/g, '_');
                            if(!sanitizedPhone) sanitizedPhone = "Umum";
                            a.download = `INVOICE Pemberian Barang Hilang_${sanitizedPhone}.pdf`;
                            
                            a.click();
                            window.URL.revokeObjectURL(blobUrl);
        
                            setTimeout(() => {
                                setShowModal(false);
                                setForm({
                                    cs_name: "",
                                    customer_name: "",
                                    customer_phone: "",
                                    claim_date: "",
                                    proof_photo: null
                                });
                                fetchItems(currentPage); // refresh tabel
                            }, 500);
                        })
                        .catch(err => {
                            console.error(err);
                            alert("❌ Gagal mencetak invoice");
                        });
                })
                .catch(err => {
                    console.error(err);
                    alert("❌ Terjadi kesalahan saat menyimpan data invoice history");
                });
                
            return;
        }

        axios.post("/api/claim", formData)
            .then(() => {
                alert("Barang berhasil di claim");
                setShowModal(false);
                setForm({
                    cs_name: "",
                    customer_name: "",
                    customer_phone: "",
                    claim_date: "",
                    proof_photo: null
                });
                fetchItems(currentPage);
            })
            .catch(err => {
                console.log(err);
                alert("Terjadi kesalahan saat claim");
            });
    };

    return (
        <>
        <style>{`
          .premium-input::placeholder { color: rgba(255, 255, 255, 0.6) !important; }
          .premium-input option { background: #14192d !important; color: #fff !important; }
          .glass-table { --bs-table-bg: transparent; --bs-table-color: rgba(255,255,255,0.85); color: rgba(255,255,255,0.85); border-color: rgba(255,255,255,0.05); }
          .glass-table th { color: #fff !important; font-weight: 600; text-transform: uppercase; font-size: 13px; letter-spacing: 1px; border-bottom: 2px solid rgba(250,202,6,0.6) !important; padding: 18px 15px; }
          .glass-table td { padding: 16px 15px; vertical-align: middle; border-bottom: 1px solid rgba(255,255,255,0.05); color: rgba(255,255,255,0.85) !important; }
          .glass-table tbody tr { transition: all 0.3s ease; }
          .glass-table tbody tr:hover { background: rgba(255,255,255,0.03) !important; box-shadow: inset 0 0 20px rgba(250,202,6,0.05); }
          
          /* Custom Scrollbar for Table */
          .custom-scrollbar::-webkit-scrollbar { height: 8px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); border-radius: 4px; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(250,202,6,0.5); }
        `}</style>

        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Header />

            <div
                style={{
                    backgroundImage: `linear-gradient(rgba(10, 15, 30, 0.8), rgba(10, 15, 30, 0.85)), url(${bg})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundAttachment: "fixed",
                    flex: 1,
                    position: "relative",
                    overflow: "hidden",
                    paddingBottom: "60px",
                    paddingTop: "100px"
                }}
            >
                {/* Decorative Elements */}
                <div style={{ position: "absolute", top: "-10%", left: "-5%", width: "50vw", height: "50vw", background: "radial-gradient(circle, rgba(250,202,6,0.08) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }}></div>
                <div style={{ position: "absolute", bottom: "-10%", right: "10%", width: "50vw", height: "50vw", background: "radial-gradient(circle, rgba(11,190,245,0.08) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }}></div>

                <div className="container-fluid px-4 px-lg-5" style={{ position: "relative", zIndex: 1 }}>

                    <div 
                        style={{
                            background: "rgba(20, 25, 45, 0.65)",
                            backdropFilter: "blur(30px)",
                            WebkitBackdropFilter: "blur(30px)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            borderRadius: "24px",
                            boxShadow: "0 25px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
                            color: "#fff",
                            overflow: "hidden"
                        }}>

                        <div
                            className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 p-4"
                            style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
                        >
                            <h4 className="mb-0 text-white" style={{ fontWeight: "700", letterSpacing: "0.5px" }}>
                                <span style={{ color: "transparent", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundImage: "linear-gradient(135deg, #faca06 0%, #ff6b35 100%)" }}>Found</span> Items Center
                            </h4>

                            <div className="d-flex flex-wrap gap-2">
                                {/* EXPORT EXCEL — admin + management */}
                                {canExport && (
                                    <button onClick={handleExportExcel} style={styles.btnPillSuccess}>
                                        <i className="bi bi-file-earmark-excel me-1"></i> Excel
                                    </button>
                                )}

                                {/* EXPORT PDF — admin + management */}
                                {canExport && (
                                    <button onClick={handleExportPdf} style={styles.btnPillDanger}>
                                        <i className="bi bi-file-earmark-pdf me-1"></i> PDF
                                    </button>
                                )}

                                {/* RESET DATA & HAPUS SEMUA DATA — admin only */}
                                {isAdmin && (
                                    <>
                                        <button
                                            onClick={() => {
                                                if (isResetMode && selectedResetIds.length > 0) {
                                                    handleResetItems();
                                                } else {
                                                    setIsResetMode(!isResetMode);
                                                    setSelectedResetIds([]);
                                                }
                                            }}
                                            style={isResetMode ? styles.btnPillWarning : styles.btnPillWarningOutline}
                                        >
                                            {isResetMode ? "Reset" : "Select Reset"}
                                        </button>
                                        {!isResetMode && (
                                            <button
                                                onClick={handleDeleteAll}
                                                style={styles.btnPillDangerOutline}
                                            >
                                                🗑 Hapus Semua
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="p-4">

                            {/* FILTER */}
                            <div className="row mb-4 g-3">
                                <div className="col-12 col-md-3">
                                    <input
                                        type="text"
                                        className="form-control premium-input"
                                        placeholder="Search barang/no.kendaraan..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        style={styles.premiumInputProps}
                                        onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                                        onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                                    />
                                </div>

                                <div className="col-6 col-md-2">
                                    <select
                                        className="form-control premium-input"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        style={styles.premiumInputProps}
                                        onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                                        onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                                    >
                                        <option value="">Kategori (Semua)</option>
                                        <option value="Elektronik">Elektronik</option>
                                        <option value="Aksesoris">Aksesoris</option>
                                        <option value="Dokumen">Dokumen</option>
                                        <option value="Lainnya">Lainnya</option>
                                    </select>
                                </div>

                                <div className="col-6 col-md-2">
                                    <select
                                        className="form-control premium-input"
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        style={styles.premiumInputProps}
                                        onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                                        onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                                    >
                                        <option value="">Status (Semua)</option>
                                        <option value="Available">Available</option>
                                        <option value="Claimed">Claimed</option>
                                        <option value="Canceled">Canceled</option>
                                    </select>
                                </div>

                                <div className="col-6 col-md-3">
                                    <input
                                        type="date"
                                        className="form-control premium-input"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        style={{...styles.premiumInputProps, color: date ? "#fff" : "rgba(255,255,255,0.5)"}}
                                        onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                                        onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                                    />
                                </div>

                                <div className="col-6 col-md-2">
                                    <button
                                        style={{
                                            ...styles.btnFilter,
                                            width: "100%",
                                            height: "100%"
                                        }}
                                        onClick={() => fetchItems(1)}
                                    >
                                        Filter Data
                                    </button>
                                </div>
                            </div>

                            {/* TABLE */}
                            <div className="table-responsive custom-scrollbar" style={{ minHeight: "400px" }}>
                                <table className="table glass-table align-middle">
                                    <thead>
                                        <tr>
                                            {isResetMode && <th className="text-center">Reset</th>}
                                            <th className="text-center">Foto</th>
                                            <th>Nama Barang</th>
                                            <th>Kategori</th>
                                            <th>Lokasi</th>
                                            <th>CS Input</th>
                                            <th>Tanggal</th>
                                            <th className="text-center">Hari</th>
                                            <th>Kendaraan</th>
                                            <th>Pelapor</th>
                                            <th>NIK</th>
                                            <th>Jabatan</th>
                                            <th className="text-center">Status</th>
                                            <th className="text-center">Aksi</th>
                                            <th className="text-center">History</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map(item => (
                                            <tr key={item.id} style={isResetMode && item.status !== 'Available' ? { cursor: "pointer" } : {}} onClick={() => {
                                                if(isResetMode && item.status !== 'Available') {
                                                    toggleResetSelect(item.id, item.status);
                                                }
                                            }}>
                                                {isResetMode && (
                                                    <td className="text-center" onClick={(e) => e.stopPropagation()}>
                                                        <input 
                                                            type="checkbox" 
                                                            checked={selectedResetIds.includes(item.id)}
                                                            disabled={item.status === 'Available'}
                                                            onChange={() => toggleResetSelect(item.id, item.status)}
                                                            style={{ cursor: item.status === 'Available' ? "not-allowed" : "pointer", width: "18px", height: "18px", accentColor: "#faca06" }}
                                                        />
                                                    </td>
                                                )}
                                                <td className="text-center">
                                                    {item.photo ?
                                                        <img
                                                            src={`/storage/${item.photo}`}
                                                            style={{
                                                                width: "50px",
                                                                height: "50px",
                                                                objectFit: "cover",
                                                                borderRadius: "8px",
                                                                cursor: "pointer",
                                                                transition: "all 0.3s ease",
                                                                border: "1px solid rgba(255,255,255,0.2)"
                                                            }}
                                                            alt="foto"
                                                            onClick={() => openPhotoModal(`/storage/${item.photo}`)}
                                                            onMouseEnter={(e) => { e.target.style.transform = "scale(1.15)"; e.target.style.boxShadow = "0 5px 15px rgba(0,0,0,0.5)"; }}
                                                            onMouseLeave={(e) => { e.target.style.transform = "scale(1)"; e.target.style.boxShadow = "none"; }}
                                                        />
                                                        :
                                                        <div style={{ width: "50px", height: "50px", background: "rgba(255,255,255,0.05)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "rgba(255,255,255,0.4)" }}>No Pic</div>
                                                    }
                                                </td>
                                                <td><strong style={{ color: "#fff", letterSpacing: "0.5px" }}>{item.item_name}</strong></td>
                                                <td>{item.category}</td>
                                                <td>{item.found_location}</td>
                                                <td style={{ fontSize: "13px" }}>{item.cs_input_name || "-"}</td>
                                                <td>
                                                    <div style={{ fontSize: "13px", background: "rgba(250,202,6,0.1)", color: "#faca06", padding: "4px 8px", borderRadius: "6px", display: "inline-block", border: "1px solid rgba(250,202,6,0.2)" }}>
                                                        {new Date(item.created_at).toLocaleDateString("id-ID")}
                                                    </div>
                                                </td>
                                                <td className="text-center">
                                                    <span style={{ fontWeight: "700", opacity: 0.9 }}>
                                                        {Math.floor((new Date() - new Date(item.created_at)) / (1000 * 60 * 60 * 24))}
                                                    </span>
                                                </td>
                                                <td>{item.vehicle_number || "-"}</td>
                                                <td>{item.pelapor_name || "-"}</td>
                                                <td style={{ fontSize: "13px" }}>{item.nik_pelapor || "-"}</td>
                                                <td style={{ fontSize: "13px" }}>{item.jabatan || "-"}</td>
                                                <td className="text-center">
                                                    {item.status === "Available" && <span style={styles.badgeSuccess}>Available</span>}
                                                    {item.status === "Claimed" && <span style={styles.badgePrimary}>Claimed</span>}
                                                    {item.status === "Canceled" && <span style={styles.badgeDanger}>Canceled</span>}
                                                </td>
                                                <td className="text-center">
                                                    {canInput && item.status === "Available" && (
                                                        <button
                                                            style={styles.btnActionWarning}
                                                            onClick={() => openClaimModal(item)}
                                                        >
                                                            Claim
                                                        </button>
                                                    )}
                                                    {canInput && item.status === "Canceled" && (
                                                        <button
                                                            style={styles.btnActionDanger}
                                                            onClick={() => openClaimModal(item)}
                                                        >
                                                            Form
                                                        </button>
                                                    )}
                                                    {item.status === "Claimed" && (
                                                        <span style={{ fontSize: "12px", opacity: 0.5 }}>✓ Done</span>
                                                    )}
                                                    {isManagement && item.status !== "Claimed" && (
                                                        <span style={{ fontSize: "11px", opacity: 0.4, fontStyle: "italic" }}>View only</span>
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    {item.status !== "Available" ?
                                                        <div 
                                                            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "32px", height: "32px", borderRadius: "50%", background: "rgba(250,202,6,0.1)", cursor: "pointer", transition: "all 0.2s" }}
                                                            onClick={() => openHistory(item)}
                                                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(250,202,6,0.2)"; e.currentTarget.style.transform = "scale(1.1)"; }}
                                                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(250,202,6,0.1)"; e.currentTarget.style.transform = "scale(1)"; }}
                                                        >
                                                            <FaFileAlt style={{ color: "#faca06", fontSize: "14px" }} />
                                                        </div>
                                                        :
                                                        <span style={{ opacity: 0.3 }}>-</span>
                                                    }
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                
                                {items.length === 0 && (
                                    <div className="text-center py-5" style={{ color: "rgba(255,255,255,0.4)" }}>
                                        <i className="bi bi-inbox fs-1 mb-2 d-block"></i>
                                        <p>Data tidak ditemukan</p>
                                    </div>
                                )}
                            </div>

                            {/* PAGINATION */}
                            <div className="d-flex justify-content-center mt-4 gap-2">
                                <button
                                    style={currentPage === 1 ? styles.pageBtnDisabled : styles.pageBtn}
                                    disabled={currentPage === 1}
                                    onClick={() => fetchItems(currentPage - 1)}
                                >
                                    Prev
                                </button>

                                {Array.from({ length: lastPage }, (_, index) => (
                                    <button
                                        key={index}
                                        style={currentPage === index + 1 ? styles.pageBtnActive : styles.pageBtn}
                                        onClick={() => fetchItems(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                ))}

                                <button
                                    style={currentPage === lastPage ? styles.pageBtnDisabled : styles.pageBtn}
                                    disabled={currentPage === lastPage}
                                    onClick={() => fetchItems(currentPage + 1)}
                                >
                                    Next
                                </button>
                            </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />

            {/* MODAL CLAIM */}
            {showModal && selectedItem && (
                <div 
                    style={{ 
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        background: "rgba(0,0,0,0.6)",
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1050
                    }}
                >
                    <div style={{ width: "100%", maxWidth: "500px", margin: "0 15px" }}>
                        <div 
                            className="modal-content" 
                            style={{ 
                                background: "rgba(20, 25, 45, 0.9)", 
                                border: "1px solid rgba(255,255,255,0.1)",
                                borderRadius: "16px",
                                boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
                                color: "#fff",
                                overflow: "hidden"
                            }}
                        >
                            <form onSubmit={handleSubmit}>
                                <div className="modal-header" style={{ borderBottom: "1px solid rgba(255,255,255,0.1)", background: "rgba(0,0,0,0.2)", padding: "20px" }}>
                                    <h5 className="mb-0 text-white" style={{ fontWeight: "700" }}>
                                        {isCanceledForm ? "Form Canceled / Invoice" : <span>Claim <span style={{ color: "#faca06" }}>Barang</span></span>}
                                    </h5>
                                    <button 
                                        type="button" 
                                        className="btn-close btn-close-white" 
                                        onClick={closeModal}
                                        style={{ opacity: 0.8 }}
                                    ></button>
                                </div>
                                <div className="modal-body p-4">
                                    {isCanceledForm && (
                                        <div className="mb-4" style={{ background: "rgba(255,255,255,0.03)", padding: "16px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.05)" }}>
                                            <div className="row g-3">
                                                <div className="col-6">
                                                    <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>Nama CS Input (Awal)</label>
                                                    <div className="fw-bold">{selectedItem?.cs_input_name || "-"}</div>
                                                </div>
                                                <div className="col-6">
                                                    <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>Nama Barang</label>
                                                    <div className="fw-bold text-warning">{selectedItem?.item_name || "-"}</div>
                                                </div>
                                                <div className="col-6">
                                                    <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>Umur Barang (Hari)</label>
                                                    <div className="fw-bold">
                                                        {selectedItem ? Math.floor((new Date() - new Date(selectedItem.created_at)) / (1000 * 60 * 60 * 24)) : "-"} Hari
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="mb-3">
                                        <label className="mb-1" style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>Nama CS Claim</label>
                                        <input
                                            className="form-control premium-input"
                                            value={form.cs_name}
                                            onChange={(e) => setForm({ ...form, cs_name: e.target.value })}
                                            required
                                            style={styles.premiumInputProps}
                                            onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                                            onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                                        />
                                    </div>
                                    {!isCanceledForm && (
                                        <>
                                            <div className="mb-3">
                                                <label className="mb-1" style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>Nama Customer</label>
                                                <input
                                                    className="form-control premium-input"
                                                    value={form.customer_name}
                                                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                                                    required={!isCanceledForm}
                                                    style={styles.premiumInputProps}
                                                    onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                                                    onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                                                />
                                            </div>
                                        </>
                                    )}

                                    <div className="mb-3">
                                        <label className="mb-1" style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>Nomor HP Pelapor</label>
                                        <input
                                            className="form-control premium-input"
                                            value={form.customer_phone}
                                            onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                                            required
                                            style={styles.premiumInputProps}
                                            onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                                            onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                                        />
                                    </div>
                                    
                                    {!isCanceledForm && (
                                        <>
                                            <div className="mb-3">
                                                <label className="mb-1" style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>Tanggal Claim</label>
                                                <input
                                                    type="date"
                                                    className="form-control premium-input"
                                                    value={form.claim_date}
                                                    onChange={(e) => setForm({ ...form, claim_date: e.target.value })}
                                                    required={!isCanceledForm}
                                                    style={{...styles.premiumInputProps, color: form.claim_date ? "#fff" : "rgba(255,255,255,0.5)"}}
                                                    onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                                                    onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                                                />
                                            </div>
                                            <div className="mb-3">
                                                <label className="mb-1" style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>Bukti Foto</label>
                                                <input
                                                    type="file"
                                                    className="form-control premium-input"
                                                    onChange={(e) => setForm({ ...form, proof_photo: e.target.files[0] })}
                                                    style={styles.premiumInputProps}
                                                    required={!isCanceledForm}
                                                    accept="image/jpg,image/jpeg,image/png"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="modal-footer" style={{ borderTop: "1px solid rgba(255,255,255,0.1)", background: "rgba(0,0,0,0.1)", padding: "16px 20px" }}>
                                    <button type="button" className="btn text-white me-2" onClick={closeModal} style={{ background: "rgba(255,255,255,0.1)", border: "none" }}>Batal</button>
                                    <button type="submit" className="btn" style={styles.btnActionWarning}>
                                        {isCanceledForm ? "Cetak Invoice" : "Submit Claim"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL HISTORY */}
            {showHistory && selectedItem && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        background: "rgba(0,0,0,0.6)",
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1050
                    }}
                    onClick={closeHistory}
                >
                    <div
                        style={{
                            width: "700px",
                            maxWidth: "95%",
                            background: "rgba(20, 25, 45, 0.95)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            borderRadius: "16px",
                            overflow: "hidden",
                            boxShadow: "0 25px 60px rgba(0,0,0,0.6)",
                            color: "#fff"
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ background: "rgba(0,0,0,0.3)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h5 className="mb-0 text-white" style={{ fontWeight: "700" }}>📋 Claim <span style={{ color: "#faca06" }}>History</span></h5>
                            <button
                                type="button"
                                onClick={closeHistory}
                                style={{ border: "none", background: "transparent", fontSize: "22px", cursor: "pointer", color: "rgba(255,255,255,0.8)", transition: "all 0.2s" }}
                                onMouseEnter={(e) => e.target.style.color = "#fff"}
                                onMouseLeave={(e) => e.target.style.color = "rgba(255,255,255,0.8)"}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ padding: "24px" }}>
                            <h5 style={{ color: "#faca06", fontWeight: "700", letterSpacing: "0.5px" }} className="mb-4">{selectedItem.item_name}</h5>

                            <div className="row mb-4">
                                <div className="col-md-6 mb-3 mb-md-0">
                                    <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "13px", textTransform: "uppercase", letterSpacing: "1px" }}>Kategori</label>
                                    <div className="fw-bold fs-6">{selectedItem.category}</div>
                                </div>
                                <div className="col-md-6">
                                    <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "13px", textTransform: "uppercase", letterSpacing: "1px" }}>Status</label>
                                    <div>
                                        {selectedItem.status === "Available" && <span style={styles.badgeSuccess}>Available</span>}
                                        {selectedItem.status === "Claimed" && <span style={styles.badgePrimary}>Claimed</span>}
                                        {selectedItem.status === "Canceled" && <span style={styles.badgeDanger}>Canceled</span>}
                                    </div>
                                </div>
                            </div>

                            <div style={{ height: "1px", background: "rgba(255,255,255,0.1)", margin: "20px 0" }}></div>

                            <h6 className="mb-4" style={{ fontWeight: "600", color: "#fff" }}>Detail Pengambilan Barang</h6>

                            <div className="row g-4">
                                <div className="col-md-6">
                                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                                        <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>
                                            {selectedItem.status === "Canceled" ? "Nama Pelapor" : "Customer"}
                                        </label>
                                        <div className="fw-bold">
                                            {selectedItem.status === "Canceled" ? (selectedItem.pelapor_name || "-") : (selectedItem.claim?.customer_name || "-")}
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                                        <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>Nama CS Claim</label>
                                        <div className="fw-bold">{selectedItem.claim?.cs_name || "-"}</div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                                        <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>
                                            {selectedItem.status === "Canceled" ? "Nomor HP Pelapor" : "Nomor HP Customer"}
                                        </label>
                                        <div className="fw-bold">{selectedItem.claim?.customer_phone || "-"}</div>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div style={{ background: "rgba(255,255,255,0.03)", padding: "16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                                        <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>Tanggal Claim</label>
                                        <div className="fw-bold">
                                            {selectedItem.claim?.claim_date
                                                ? new Date(selectedItem.claim.claim_date).toLocaleDateString("id-ID", {
                                                    day: "2-digit",
                                                    month: "long",
                                                    year: "numeric"
                                                })
                                                : "-"
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {selectedItem.claim?.proof_photo && (
                                <div className="mt-4 p-3" style={{ background: "rgba(0,0,0,0.2)", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                                    <label style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "12px", display: "block" }}>Bukti Pengambilan Barang</label>
                                    <div style={{ textAlign: "center" }}>
                                        <img
                                            src={`/storage/${selectedItem.claim.proof_photo}`}
                                            className="img-fluid rounded"
                                            style={{ maxHeight: "250px", objectFit: "contain", border: "1px solid rgba(255,255,255,0.1)" }}
                                            alt="bukti"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div style={{ padding: "16px 24px", borderTop: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.2)", display: "flex", justifyContent: "flex-end" }}>
                            <button
                                type="button"
                                className="btn text-white"
                                style={{ background: "rgba(255,255,255,0.1)", border: "none", padding: "8px 24px", borderRadius: "8px", fontWeight: "600", transition: "all 0.2s" }}
                                onClick={closeHistory}
                                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.15)"; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showPhotoModal && selectedPhoto && (
                <div
                    onClick={closePhotoModal}
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        background: "rgba(0,0,0,0.85)",
                        zIndex: 9999,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backdropFilter: "blur(6px)",
                        WebkitBackdropFilter: "blur(6px)",
                        cursor: "zoom-out"
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ position: "relative", cursor: "default" }}
                    >
                        <button
                            onClick={closePhotoModal}
                            style={{
                                position: "absolute",
                                top: "-16px",
                                right: "-16px",
                                width: "36px",
                                height: "36px",
                                borderRadius: "50%",
                                background: "rgba(255,255,255,0.15)",
                                border: "1px solid rgba(255,255,255,0.3)",
                                color: "#fff",
                                fontSize: "18px",
                                lineHeight: 1,
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                zIndex: 10000
                            }}
                        >✕</button>
                        <img
                            src={selectedPhoto}
                            alt="preview-full"
                            style={{
                                maxWidth: "90vw",
                                maxHeight: "85vh",
                                borderRadius: "16px",
                                objectFit: "contain",
                                boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
                                border: "2px solid rgba(255,255,255,0.15)",
                                display: "block"
                            }}
                        />
                    </div>
                </div>
            )}
        </>
    );
}

const styles = {
    premiumInputProps: {
        background: "rgba(255, 255, 255, 0.06)",
        border: "1px solid rgba(255,255,255,0.15)",
        color: "#fff",
        padding: "12px 16px",
        borderRadius: "10px",
        fontSize: "14px",
        transition: "all 0.3s ease",
        outline: "none",
        boxShadow: "none"
    },
    premiumInputFocusProps: {
        background: "rgba(255,255,255,0.1)",
        borderColor: "rgba(250,202,6,0.5)",
        boxShadow: "0 0 20px rgba(250,202,6,0.15)"
    },
    btnFilter: {
        background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
        border: "1px solid rgba(255,255,255,0.2)",
        color: "#fff",
        borderRadius: "10px",
        fontWeight: "600",
        transition: "all 0.3s ease"
    },
    btnPillSuccess: {
        background: "rgba(34, 197, 94, 0.15)",
        color: "#4ade80",
        border: "1px solid rgba(34, 197, 94, 0.3)",
        padding: "8px 16px",
        borderRadius: "30px",
        fontSize: "13px",
        fontWeight: "600",
        transition: "all 0.2s"
    },
    btnPillDanger: {
        background: "rgba(239, 68, 68, 0.15)",
        color: "#f87171",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        padding: "8px 16px",
        borderRadius: "30px",
        fontSize: "13px",
        fontWeight: "600",
        transition: "all 0.2s"
    },
    btnPillDangerOutline: {
        background: "transparent",
        color: "#f87171",
        border: "1px solid rgba(239, 68, 68, 0.5)",
        padding: "8px 16px",
        borderRadius: "30px",
        fontSize: "13px",
        fontWeight: "600",
        transition: "all 0.2s"
    },
    btnPillWarning: {
        background: "rgba(250, 202, 6, 0.15)",
        color: "#faca06",
        border: "1px solid rgba(250, 202, 6, 0.3)",
        padding: "8px 16px",
        borderRadius: "30px",
        fontSize: "13px",
        fontWeight: "600",
        transition: "all 0.2s"
    },
    btnPillWarningOutline: {
        background: "transparent",
        color: "#faca06",
        border: "1px solid rgba(250, 202, 6, 0.5)",
        padding: "8px 16px",
        borderRadius: "30px",
        fontSize: "13px",
        fontWeight: "600",
        transition: "all 0.2s"
    },
    badgeSuccess: {
        background: "rgba(34, 197, 94, 0.15)",
        color: "#4ade80",
        border: "1px solid rgba(34, 197, 94, 0.3)",
        padding: "4px 10px",
        borderRadius: "6px",
        fontSize: "12px",
        fontWeight: "600"
    },
    badgePrimary: {
        background: "rgba(56, 189, 248, 0.15)",
        color: "#38bdf8",
        border: "1px solid rgba(56, 189, 248, 0.3)",
        padding: "4px 10px",
        borderRadius: "6px",
        fontSize: "12px",
        fontWeight: "600"
    },
    badgeDanger: {
        background: "rgba(239, 68, 68, 0.15)",
        color: "#f87171",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        padding: "4px 10px",
        borderRadius: "6px",
        fontSize: "12px",
        fontWeight: "600"
    },
    btnActionWarning: {
        background: "linear-gradient(135deg, #faca06 0%, #d97706 100%)",
        border: "none",
        color: "#000",
        padding: "6px 14px",
        borderRadius: "6px",
        fontSize: "12px",
        fontWeight: "700",
        boxShadow: "0 4px 10px rgba(250, 202, 6, 0.2)"
    },
    btnActionDanger: {
        background: "rgba(239, 68, 68, 0.2)",
        border: "1px solid rgba(239, 68, 68, 0.4)",
        color: "#fca5a5",
        padding: "6px 14px",
        borderRadius: "6px",
        fontSize: "12px",
        fontWeight: "600",
    },
    pageBtn: {
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#fff",
        padding: "6px 14px",
        borderRadius: "8px",
        fontSize: "14px",
        transition: "all 0.2s"
    },
    pageBtnActive: {
        background: "rgba(250,202,6,0.2)",
        border: "1px solid rgba(250,202,6,0.5)",
        color: "#faca06",
        padding: "6px 14px",
        borderRadius: "8px",
        fontSize: "14px",
        fontWeight: "700",
        boxShadow: "0 0 15px rgba(250,202,6,0.1)"
    },
    pageBtnDisabled: {
        background: "transparent",
        border: "1px solid rgba(255,255,255,0.05)",
        color: "rgba(255,255,255,0.2)",
        padding: "6px 14px",
        borderRadius: "8px",
        fontSize: "14px",
        cursor: "not-allowed"
    }
};