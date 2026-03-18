import React, { useState, useEffect } from "react";
import axios from "axios";
import bg from "../../images/background.png";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function LostItems() {

  const [form, setForm] = useState({
    item_name: "",
    category: "",
    found_location: "",
    cs_input_name: "",
    vehicle_number: "",
    pelapor_name: "",
    nik_pelapor: "",
    jabatan: "",
    date: new Date().toISOString().split("T")[0],
    photo: null
  })

  const [preview, setPreview] = useState(null)

  // Role-based access
  const authUser = JSON.parse(localStorage.getItem("auth_user") || "{}");
  const isManagement = authUser.role === "management";

  const [showLightbox, setShowLightbox] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);

  /* ================= CAMERA FUNCTIONS ================= */

  const openCamera = async () => {
    setShowCameraModal(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert("Tidak bisa akses kamera");
      console.log(err);
    }
  };

  const closeCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setShowCameraModal(false);
  };

  const capturePhoto = () => {
    if (canvasRef.current && videoRef.current) {
      const context = canvasRef.current.getContext("2d");
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);

      canvasRef.current.toBlob((blob) => {
        const file = new File([blob], "camera_photo.jpg", { type: "image/jpeg" });
        setForm({ ...form, photo: file });
        setPreview(URL.createObjectURL(file));
        closeCamera();
      });
    }
  };

  useEffect(() => {
    // Component mounted
  }, [])

  /* ================= HANDLE FORM ================= */

  const handleChange = (e) => {

    const { name, value, files } = e.target

    if (name === "photo") {

      const file = files[0]

      setForm({ ...form, photo: file })

      if (file) {
        setPreview(URL.createObjectURL(file))
      }

    } else {

      setForm({ ...form, [name]: value })

    }

  }

  const submitForm = (e) => {

    e.preventDefault()

    let data = new FormData()

    data.append("item_name", form.item_name)
    data.append("category", form.category)
    data.append("found_location", form.found_location)
    data.append("cs_input_name", form.cs_input_name)
    data.append("vehicle_number", form.vehicle_number)
    data.append("pelapor_name", form.pelapor_name)
    data.append("nik_pelapor", form.nik_pelapor)
    data.append("jabatan", form.jabatan)
    data.append("date", form.date)

    if (form.photo) {
      data.append("photo", form.photo)
    }

    axios.post("/api/lost-items", data, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    })
      .then(() => {

        alert("Barang berhasil diinput")

        setForm({
          item_name: "",
          category: "",
          found_location: "",
          cs_input_name: "",
          vehicle_number: "",
          pelapor_name: "",
          nik_pelapor: "",
          jabatan: "",
          date: new Date().toISOString().split("T")[0],
          photo: null
        })

        setPreview(null)

      })
      .catch((err) => {

        console.log(err)
        alert("Submit gagal")

      })

  }

  return (

    <>
      <style>{`
  .premium-input::placeholder {
    color: rgba(255, 255, 255, 0.6) !important;
  }
  .premium-input::-webkit-input-placeholder {
    color: rgba(255, 255, 255, 0.6) !important;
  }
  .premium-input:-moz-placeholder {
    color: rgba(255, 255, 255, 0.6) !important;
  }
  .premium-input::-moz-placeholder {
    color: rgba(255, 255, 255, 0.6) !important;
  }
  .premium-input option {
    background: #14192d !important;
    color: #fff !important;
  }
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
            padding: "80px 0",
            position: "relative",
            overflow: "hidden"
          }}
        >

          {/* Decorative Elements */}
          <div style={{ position: "absolute", top: "-10%", left: "-5%", width: "50vw", height: "50vw", background: "radial-gradient(circle, rgba(250,202,6,0.08) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }}></div>
          <div style={{ position: "absolute", bottom: "-10%", right: "10%", width: "50vw", height: "50vw", background: "radial-gradient(circle, rgba(11,190,245,0.08) 0%, transparent 60%)", filter: "blur(60px)", zIndex: 0, pointerEvents: "none" }}></div>

          <div className="container" style={{ position: "relative", zIndex: 1 }}>

            <div className="row align-items-center justify-content-between mb-5">

              {/* WARNING CARD (LEFT) */}
              <div className="col-lg-5 col-md-12 mb-5 mb-lg-0 pe-lg-4">
                <div
                  style={{
                    background: "linear-gradient(135deg, rgba(250,202,6,0.1) 0%, rgba(255,107,53,0.1) 100%)",
                    border: "1px solid rgba(250,202,6,0.3)",
                    borderRadius: "20px",
                    padding: "30px",
                    boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
                    backdropFilter: "blur(10px)",
                    WebkitBackdropFilter: "blur(10px)",
                  }}
                >
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <h4 style={{ color: "#fff", fontWeight: "700", margin: 0, letterSpacing: "0.5px", fontSize: "20px" }}>
                      ⚠️ Perhatian
                    </h4>
                  </div>

                  <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "16px", lineHeight: "1.6", marginBottom: "15px" }}>
                    Harap pastikan <strong>semua kolom</strong> pada formulir di samping telah diisi dengan informasi yang akurat dan lengkap.
                  </p>

                  <ul style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px", lineHeight: "1.7", paddingLeft: "20px", marginBottom: "0" }}>
                    <li>Periksa kembali data diri pelapor sebelum menyimpan.</li>
                    <li>Pastikan foto barang terlihat jelas (jika ada).</li>
                    <li>Deskripsi barang harus mendetail untuk mempermudah pencarian.</li>
                    <li>Informasi yang tidak valid dapat menghambat proses pengembalian barang.</li>
                  </ul>
                </div>
              </div>

              {/* FORM CONTAINER (RIGHT) */}
              <div className="col-lg-7 col-md-12">

                <div
                  style={{
                    padding: "40px",
                    borderRadius: "28px",
                    background: "rgba(20, 25, 45, 0.65)",
                    backdropFilter: "blur(30px)",
                    WebkitBackdropFilter: "blur(30px)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: "0 25px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)",
                    color: "#fff"
                  }}
                >

                  <div style={{ marginBottom: "30px" }}>
                    <h3 style={{ fontWeight: "700", marginBottom: "10px", color: "#fff" }}>Item Details</h3>
                    <div style={{ height: "2px", width: "40px", background: "linear-gradient(90deg, #faca06, transparent)" }}></div>
                  </div>

                  {/* BANNER VIEW-ONLY untuk management */}
                  {isManagement && (
                    <div style={{
                      background: "rgba(11,190,245,0.08)",
                      border: "1px solid rgba(11,190,245,0.3)",
                      borderRadius: "12px",
                      padding: "14px 20px",
                      marginBottom: "20px",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      color: "rgba(255,255,255,0.8)",
                      fontSize: "14px"
                    }}>
                      <span style={{ fontSize: "18px" }}>👁️</span>
                      <span>Anda login sebagai <strong>Management</strong> — halaman ini <strong>view only</strong>. Input data tidak diizinkan.</span>
                    </div>
                  )}

                  <form onSubmit={isManagement ? (e) => e.preventDefault() : submitForm}>

                    <div className="row">

                      <div className="col-md-6 mb-4">
                        <label style={styles.inputLabel}>Nama Barang</label>
                        <input
                          type="text"
                          name="item_name"
                          className="form-control premium-input"
                          placeholder="Cth: Dompet Hitam"
                          value={form.item_name}
                          onChange={handleChange}
                          required
                          style={styles.premiumInputProps}
                          onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                          onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                        />
                      </div>

                      <div className="col-md-6 mb-4">
                        <label style={styles.inputLabel}>Kategori</label>
                        <select
                          name="category"
                          className="form-control premium-input"
                          value={form.category}
                          onChange={handleChange}
                          required
                          style={styles.premiumInputProps}
                          onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                          onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                        >
                          <option value="" disabled>Pilih kategori</option>
                          <option value="Elektronik">Elektronik</option>
                          <option value="Aksesoris">Aksesoris</option>
                          <option value="Dokumen">Dokumen</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>

                    </div>

                    {/* TANGGAL OTOMATIS */}
                    <div className="mb-4">
                      <label style={styles.inputLabel}>Tanggal Laporan</label>
                      <input
                        type="date"
                        name="date"
                        className="form-control premium-input"
                        value={form.date}
                        readOnly
                        style={{ ...styles.premiumInputProps, opacity: 0.7, cursor: "not-allowed" }}
                      />
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-4">
                        <label style={styles.inputLabel}>Lokasi Ditemukan</label>
                        <input
                          type="text"
                          name="found_location"
                          className="form-control premium-input"
                          placeholder="Cth: Kursi Penumpang Belakang"
                          value={form.found_location}
                          onChange={handleChange}
                          required
                          style={styles.premiumInputProps}
                          onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                          onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                        />
                      </div>

                      <div className="col-md-6 mb-4">
                        <label style={styles.inputLabel}>Nama CS Input</label>
                        <input
                          type="text"
                          name="cs_input_name"
                          className="form-control premium-input"
                          placeholder="Cth: Budi CS"
                          value={form.cs_input_name}
                          onChange={handleChange}
                          style={styles.premiumInputProps}
                          onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                          onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-4">
                        <label style={styles.inputLabel}>Nomor Kendaraan</label>
                        <input
                          type="text"
                          name="vehicle_number"
                          className="form-control premium-input"
                          placeholder="Cth: CT126 (kalau bukan di kendaraan '-' saja"
                          value={form.vehicle_number}
                          onChange={handleChange}
                          required
                          style={styles.premiumInputProps}
                          onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                          onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                        />
                      </div>

                      <div className="col-md-6 mb-4">
                        <label style={styles.inputLabel}>Nama Pelapor</label>
                        <input
                          type="text"
                          name="pelapor_name"
                          className="form-control premium-input"
                          placeholder="Cth: Budi Santoso"
                          value={form.pelapor_name}
                          onChange={handleChange}
                          required
                          style={styles.premiumInputProps}
                          onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                          onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                        />
                      </div>

                      <div className="col-md-6 mb-4">
                        <label style={styles.inputLabel}>NIK Pelapor</label>
                        <input
                          type="text"
                          name="nik_pelapor"
                          className="form-control premium-input"
                          placeholder="Cth: 320123"
                          value={form.nik_pelapor}
                          onChange={handleChange}
                          required
                          style={styles.premiumInputProps}
                          onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                          onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                        />
                      </div>

                      <div className="col-md-6 mb-4">
                        <label style={styles.inputLabel}>Jabatan Pelapor</label>
                        <input
                          type="text"
                          name="jabatan"
                          className="form-control premium-input"
                          placeholder="Cth: Penumpang"
                          value={form.jabatan}
                          onChange={handleChange}
                          required
                          style={styles.premiumInputProps}
                          onFocus={(e) => Object.assign(e.target.style, styles.premiumInputFocusProps)}
                          onBlur={(e) => Object.assign(e.target.style, styles.premiumInputProps)}
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label style={styles.inputLabel}>Foto Barang</label>
                      <div style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
                        <div style={{ flex: 1 }}>
                          <input
                            type="file"
                            name="photo"
                            className="form-control premium-input"
                            onChange={handleChange}
                            style={{ ...styles.premiumInputProps, padding: "10px 18px" }}
                          />
                        </div>

                        <button
                          type="button"
                          className="btn"
                          onClick={openCamera}
                          style={{
                            whiteSpace: "nowrap",
                            background: "rgba(255,255,255,0.1)",
                            color: "#fff",
                            border: "1px solid rgba(255,255,255,0.2)",
                            padding: "14px 20px",
                            borderRadius: "12px",
                            fontWeight: "600",
                            transition: "all 0.3s ease"
                          }}
                          onMouseEnter={(e) => { e.target.style.background = "rgba(255,255,255,0.2)"; }}
                          onMouseLeave={(e) => { e.target.style.background = "rgba(255,255,255,0.1)"; }}
                        >
                          📷 Camera
                        </button>
                      </div>

                    </div>

                    {preview && (
                      <div className="mb-4 text-center">
                        <img
                          src={preview}
                          onClick={() => setShowLightbox(true)}
                          title="Klik untuk perbesar"
                          style={{
                            width: "200px",
                            borderRadius: "12px",
                            boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
                            border: "2px solid rgba(255,255,255,0.1)",
                            cursor: "zoom-in",
                            transition: "transform 0.2s ease"
                          }}
                          onMouseEnter={(e) => e.target.style.transform = "scale(1.03)"}
                          onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
                          alt="preview"
                        />
                        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", marginTop: "6px" }}>Klik gambar untuk perbesar</div>
                      </div>
                    )}

                    {!isManagement && (
                    <button
                      className="btn w-100"
                      style={{
                        padding: "16px",
                        background: "linear-gradient(135deg, #faca06 0%, #ff6b35 100%)",
                        border: "none",
                        color: "#000",
                        borderRadius: "14px",
                        fontWeight: "800",
                        fontSize: "16px",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                        boxShadow: "0 10px 30px rgba(250,202,6,0.2)",
                        marginTop: "10px"
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = "translateY(-2px)";
                        e.target.style.boxShadow = "0 15px 40px rgba(250,202,6,0.35)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = "translateY(0)";
                        e.target.style.boxShadow = "0 10px 30px rgba(250,202,6,0.2)";
                      }}
                    >
                      Submit Lost Item
                    </button>
                    )}

                  </form>

                </div>

              </div>

            </div>

          </div>

        </div>

        <Footer />

        {/* CAMERA MODAL */}
        {showCameraModal && (
          <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div className="modal-dialog" style={{ maxWidth: "600px" }}>
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Ambil Foto Barang</h5>
                  <button type="button" className="btn-close" onClick={closeCamera}></button>
                </div>
                <div className="modal-body text-center">
                  <video
                    ref={videoRef}
                    style={{ width: "100%", borderRadius: "8px", marginBottom: "15px" }}
                    autoPlay
                    playsInline
                  />
                  <canvas ref={canvasRef} style={{ display: "none" }} />
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeCamera}>
                    Batal
                  </button>
                  <button type="button" className="btn btn-primary" onClick={capturePhoto}>
                    Ambil Foto
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* IMAGE LIGHTBOX */}
        {showLightbox && preview && (
          <div
            onClick={() => setShowLightbox(false)}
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
                onClick={() => setShowLightbox(false)}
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
                src={preview}
                alt="preview-full"
                style={{
                  maxWidth: "90vw",
                  maxHeight: "85vh",
                  borderRadius: "16px",
                  boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
                  border: "2px solid rgba(255,255,255,0.15)",
                  display: "block"
                }}
              />
            </div>
          </div>
        )}

      </div>
    </>

  )

}

const styles = {

  inputLabel: {
    fontSize: "12px",
    opacity: "0.9",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "1px",
    marginBottom: "10px",
    display: "block",
    color: "#fff"
  },

  premiumInputProps: {
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255,255,255,0.15)",
    color: "#fff",
    padding: "14px 18px",
    borderRadius: "12px",
    fontSize: "14px",
    transition: "all 0.3s ease",
    outline: "none",
    boxShadow: "none"
  },

  premiumInputFocusProps: {
    background: "rgba(255,255,255,0.1)",
    borderColor: "rgba(250,202,6,0.5)",
    boxShadow: "0 0 20px rgba(250,202,6,0.15)"
  }

}