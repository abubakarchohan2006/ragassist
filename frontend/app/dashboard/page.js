"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, PanelLeft, X, MessageSquareDashed } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import ChatWindow from "@/components/ChatWindow";
import ConversationList from "@/components/ConversationList";
import DocumentPanel from "@/components/DocumentPanel";
import ErrorMessage from "@/components/ErrorMessage";

export default function DashboardPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [conversations, setConversations] = useState([]);
    const [activeId, setActiveId] = useState(null);
    const [error, setError] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Only logged-in users can see this page
    useEffect(() => {
        if (!loading && !user) router.replace("/login");
    }, [loading, user, router]);

    useEffect(() => {
        if (!user) return;

        apiRequest("/conversation/")
            .then((data) => setConversations(data.sort((a, b) => b.id - a.id)))
            .catch((error) => setError(error.message));
    }, [user]);

    async function createConversation(title) {
        setError("");
        try {
            const chat = await apiRequest("/conversation/", {
                method: "POST",
                body: JSON.stringify({ title }),
            });
            setConversations((old) => [chat, ...old]);
            setActiveId(chat.id);
            setSidebarOpen(false);
        } catch (error) {
            setError(error.message);
        }
    }

    async function deleteConversation(id) {
        setError("");
        try {
            await apiRequest(`/conversation/${id}`, { method: "DELETE" });
            setConversations((old) => old.filter((chat) => chat.id !== id));
            if (id === activeId) setActiveId(null);
        } catch (error) {
            setError(error.message);
        }
    }

    if (loading || !user) {
        return (
            <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                <span>Loading...</span>
            </div>
        );
    }

    const activeChat = conversations.find((c) => c.id === activeId);

    return (
        <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl bg-gradient-to-b from-slate-50 to-indigo-50/30 px-3 py-4 sm:px-6 sm:py-6">
            {/* Mobile Sidebar Toggle */}
            <div className="mb-3 flex items-center justify-between lg:hidden">
                <button
                    type="button"
                    onClick={() => setSidebarOpen((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
                >
                    {sidebarOpen ? <X className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
                    <span>{sidebarOpen ? "Close panel" : "Docs & Chats"}</span>
                </button>

                {activeChat && (
                    <span className="max-w-[55%] truncate text-xs font-medium text-slate-500">
                        {activeChat.title}
                    </span>
                )}
            </div>

            <div className="grid gap-4 lg:grid-cols-[21rem_1fr] lg:gap-6">
                <aside
                    className={`min-w-0 space-y-4 ${
                        sidebarOpen ? "block" : "hidden"
                    } lg:block`}
                >
                    <ErrorMessage message={error} />
                    <DocumentPanel />
                    <ConversationList
                        conversations={conversations}
                        activeId={activeId}
                        onSelect={(id) => {
                            setActiveId(id);
                            setSidebarOpen(false);
                        }}
                        onCreate={createConversation}
                        onDelete={deleteConversation}
                    />
                </aside>

                <section className="flex h-[calc(100vh-9.5rem)] min-h-[28rem] min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:h-[calc(100vh-7.5rem)]">
                    {activeChat && (
                        <div className="flex items-center justify-between border-b border-slate-200/70 bg-white px-4 py-3 sm:px-6">
                            <h1 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                                {activeChat.title}
                            </h1>
                            <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                                RAG Chat
                            </span>
                        </div>
                    )}

                    <div className="min-h-0 flex-1">
                        {activeId ? (
                            // key resets the chat when you switch conversations
                            <ChatWindow key={activeId} conversationId={activeId} />
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                    <MessageSquareDashed className="h-6 w-6" />
                                </span>
                                <p className="mt-3 text-sm font-medium text-slate-700">
                                    Create or select a conversation to start.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}