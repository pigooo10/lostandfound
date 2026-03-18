import React, { useState, useEffect } from "react";
import axios from "axios";
import bg from "../../images/background.png";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function ActivityLog() {
    const authUser = JSON.parse(localStorage.getItem("auth_user") || "{}");
    const isAdmin = authUser.role === "admin";
    const isManagement = authUser.role === "management";

    // Akses dilarang untuk user selain admin & management
    if (!isAdmin && !isManagement) {
        window.location.href = "/";
        return null;
    }

    const [logs, setLogs] = useState([]);
    const [actionFilter, setActionFilter] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchLogs();
    }, [page, actionFilter]);

    const fetchLogs = () => {
        setLoading(true);
        let url = `/api/logs?page=${page}`;
        if (actionFilter) {
            url += `&action_type=${actionFilter}`;
        }
        
        axios.get(url)
            .then(res => {
                setLogs(res.data.data);
                setTotalPages(res.data.last_page);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                if(err.response?.status === 403) {
                    alert('Anda tidak memiliki akses ke halaman ini');
                    window.location.href = '/';
                }
                setLoading(false);
            });
    };

    const getActionBadge = (type) => {
        const badges = {
            'LOGIN': { bg: 'rgba(11,190,245,0.1)', color: '#0bbef5', border: '1px solid rgba(11,190,245,0.3)' },
            'LOGOUT': { bg: 'rgba(255,255,255,0.05)', color: '#aaa', border: '1px solid rgba(255,255,255,0.1)' },
            'INPUT_BARANG': { bg: 'rgba(40,167,69,0.1)', color: '#28a745', border: '1px solid rgba(40,167,69,0.3)' },
            'CLAIM_BARANG': { bg: 'rgba(250,202,6,0.1)', color: '#faca06', border: '1px solid rgba(250,202,6,0.3)' },
            'EXPORT_EXCEL': { bg: 'rgba(32,114,69,0.1)', color: '#28a745', border: '1px solid rgba(32,114,69,0.3)' },
            'EXPORT_PDF': { bg: 'rgba(220,53,69,0.1)', color: '#dc3545', border: '1px solid rgba(220,53,69,0.3)' },
            'HAPUS_SEMUA': { bg: 'rgba(220,53,69,0.2)', color: '#ff4d4d', border: '1px solid rgba(220,53,69,0.5)' },
            'RESET_BARANG': { bg: 'rgba(255,107,53,0.1)', color: '#ff6b35', border: '1px solid rgba(255,107,53,0.3)' }
        };

        const style = badges[type] || badges['LOGIN'];
        return (
            <span style={{
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: '700',
                letterSpacing: '0.5px',
                ...style
            }}>
                {type.replace('_', ' ')}
            </span>
        );
    };

    const styles = {
        container: {
            minHeight: "100vh",
            backgroundImage: `url(${bg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed",
            position: "relative",
            fontFamily: "'Inter', sans-serif"
        },
        overlay: {
            position: "absolute",
            top: 0, left: 0, right: 0, bottom: 0,
            background: "linear-gradient(135deg, rgba(8,11,26,0.9) 0%, rgba(17,25,40,0.85) 100%)",
            zIndex: 1
        },
        content: {
            position: "relative",
            zIndex: 2,
            paddingTop: "120px",
            paddingBottom: "80px",
            color: "#fff"
        },
        card: {
            background: "rgba(20, 25, 45, 0.7)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "24px",
            boxShadow: "0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
            padding: "30px"
        },
        table: {
            color: "#fff",
            marginBottom: 0
        },
        th: {
            background: "rgba(0,0,0,0.3)",
            color: "rgba(255,255,255,0.8)",
            fontWeight: "600",
            fontSize: "13px",
            textTransform: "uppercase",
            letterSpacing: "1px",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            padding: "16px"
        },
        td: {
            background: "transparent",
            color: "rgba(255,255,255,0.9)",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            padding: "16px",
            verticalAlign: "middle"
        },
        filterSelect: {
            background: "rgba(0,0,0,0.3)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#fff",
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "14px",
            outline: "none",
            width: "200px",
            cursor: "pointer"
        },
        paginationBtn: {
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#fff",
            padding: "8px 16px",
            borderRadius: "8px",
            margin: "0 4px",
            cursor: "pointer",
            transition: "all 0.2s"
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.overlay}></div>
            <div style={{ position: "relative", zIndex: 10 }}>
                <Header />
            </div>

            <div style={styles.content}>
                <div className="container" style={{ maxWidth: "1200px" }}>
                    <div style={styles.card}>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h3 style={{ fontWeight: "700", marginBottom: "5px" }}>Activity <span style={{ color: "#faca06" }}>Log</span></h3>
                                <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", margin: 0 }}>
                                    Memantau semua aktivitas pengguna di sistem Lost & Found
                                </p>
                            </div>
                            
                            <select 
                                style={styles.filterSelect}
                                value={actionFilter}
                                onChange={(e) => {
                                    setActionFilter(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="" style={{background: '#14192d'}}>Semua Aktivitas</option>
                                <option value="LOGIN" style={{background: '#14192d'}}>Login</option>
                                <option value="LOGOUT" style={{background: '#14192d'}}>Logout</option>
                                <option value="INPUT_BARANG" style={{background: '#14192d'}}>Input Barang</option>
                                <option value="CLAIM_BARANG" style={{background: '#14192d'}}>Claim Barang</option>
                                <option value="EXPORT_EXCEL" style={{background: '#14192d'}}>Export Excel</option>
                                <option value="EXPORT_PDF" style={{background: '#14192d'}}>Export PDF</option>
                                <option value="HAPUS_SEMUA" style={{background: '#14192d'}}>Hapus Semua</option>
                                <option value="RESET_BARANG" style={{background: '#14192d'}}>Reset Barang</option>
                            </select>
                        </div>

                        <div className="table-responsive" style={{ minHeight: '400px' }}>
                            <table className="table" style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>Waktu</th>
                                        <th style={styles.th}>Nama Akun</th>
                                        <th style={styles.th}>Jenis Aktivitas</th>
                                        <th style={styles.th} className="w-50">Deskripsi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-5">
                                                <div className="spinner-border text-warning" role="status">
                                                    <span className="visually-hidden">Loading...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : logs.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-5" style={{ color: "rgba(255,255,255,0.5)" }}>
                                                Tidak ada log aktivitas ditemukan
                                            </td>
                                        </tr>
                                    ) : (
                                        logs.map(log => (
                                            <tr key={log.id}>
                                                <td style={styles.td}>
                                                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>
                                                        {new Date(log.created_at).toLocaleDateString("id-ID")}
                                                    </div>
                                                    <div style={{ fontSize: "14px", fontWeight: "600" }}>
                                                        {new Date(log.created_at).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                    </div>
                                                </td>
                                                <td style={styles.td}>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: "rgba(250,202,6,0.2)", color: "#faca06", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "12px" }}>
                                                            {log.user_name.substring(0, 2).toUpperCase()}
                                                        </div>
                                                        <span style={{ fontWeight: "600" }}>{log.user_name}</span>
                                                    </div>
                                                </td>
                                                <td style={styles.td}>
                                                    {getActionBadge(log.action_type)}
                                                </td>
                                                <td style={styles.td}>
                                                    <span style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", lineHeight: "1.5" }}>
                                                        {log.description}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {!loading && totalPages > 1 && (
                            <div className="d-flex justify-content-between align-items-center mt-4 pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>
                                    Halaman {page} dari {totalPages}
                                </div>
                                <div className="d-flex gap-2">
                                    <button 
                                        style={{...styles.paginationBtn, opacity: page === 1 ? 0.5 : 1}}
                                        disabled={page === 1}
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                    >
                                        &laquo; Prev
                                    </button>
                                    <button 
                                        style={{...styles.paginationBtn, opacity: page === totalPages ? 0.5 : 1}}
                                        disabled={page === totalPages}
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    >
                                        Next &raquo;
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            <Footer />
        </div>
    );
}
