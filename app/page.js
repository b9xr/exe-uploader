"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadFiles = () => {
    fetch("/api/list")
      .then((r) => r.json())
      .then((data) => setFiles(data.files || []))
      .catch(() => {});
  };

  useEffect(() => { loadFiles(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setError("Choose a file first.");
    if (!file.name.endsWith(".exe")) return setError("Only .exe files are allowed.");

    setError("");
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error((await res.json()).error || "Upload failed");
      const data = await res.json();
      setProgress(100);
      loadFiles();
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <main>
      <h1>📦 EXE Uploader</h1>

      <form onSubmit={handleUpload} style={{ marginBottom: "2rem" }}>
        <input
          type="file"
          accept=".exe"
          onChange={(e) => setFile(e.target.files[0])}
          style={{ display: "block", marginBottom: "0.5rem" }}
        />
        <button type="submit" disabled={uploading} style={{ padding: "0.5rem 1.5rem" }}>
          {uploading ? `Uploading… ${progress}%` : "Upload"}
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>

      <h2>Uploaded Files</h2>
      {files.length === 0 && <p>No files yet.</p>}
      <ul>
        {files.map((f) => (
          <li key={f.url} style={{ marginBottom: "0.5rem" }}>
            <a href={f.url} download={f.name}>{f.name}</a>
            <span style={{ color: "#888", marginLeft: "0.5rem" }}>
              ({(f.size / 1024 / 1024).toFixed(2)} MB)
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}   
