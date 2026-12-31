"use client";

import { useEffect, useState } from "react";
import { FileUp, FileText, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import ErrorMessage from "@/components/ErrorMessage";

const MAX_SIZE = 10 * 1024 * 1024;

export default function DocumentPanel() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    async function loadDocuments() {
        try {
            setDocuments(await apiRequest("/file/"));
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDocuments();
    }, []);

    async function handleUpload(event) {
        const input = event.target;
        const file = input.files[0];
        if (!file) return;

        setError("");
        if (file.size > MAX_SIZE) {
            setError("File is larger than 10 MB.");
            input.value = "";
            return;
        }

        const formData = new FormData();
        formData.append("uploaded_file", file); // name must match FastAPI

        setUploading(true);
        try {
            await apiRequest("/file/upload", { method: "POST", body: formData });
            await loadDocuments();
        } catch (error) {
            setError(error.message);
        } finally {
            setUploading(false);
            input.value = ""; // allows picking the same file again
        }
    }

    return (
        <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Documents</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {documents.length}
                </span>
            </div>

            <label className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3 py-4 text-center transition hover:border-indigo-400 hover:bg-indigo-50/50">
                {uploading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                ) : (
                    <FileUp className="h-5 w-5 text-indigo-600 transition group-hover:-translate-y-0.5" />
                )}
                <span className="mt-2 text-xs font-medium text-slate-700">
                    {uploading ? "Uploading and processing..." : "Upload a PDF (max 10 MB)"}
                </span>
                <input
                    type="file"
                    accept="application/pdf"
                    disabled={uploading}
                    onChange={handleUpload}
                    className="sr-only"
                />
            </label>

            <ErrorMessage message={error} />

            {loading ? (
                <div className="space-y-2">
                    <div className="h-7 animate-pulse rounded-lg bg-slate-100" />
                    <div className="h-7 animate-pulse rounded-lg bg-slate-100" />
                </div>
            ) : documents.length === 0 ? (
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                    No documents yet.
                </p>
            ) : (
                <ul className="max-h-44 space-y-1 overflow-y-auto pr-1 text-xs">
                    {documents.map((doc) => (
                        <li
                            key={doc.id}
                            title={doc.filename}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-700 transition hover:bg-slate-100"
                        >
                            <FileText className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                            <span className="truncate">{doc.filename}</span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}