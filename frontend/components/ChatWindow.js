"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { apiRequest } from "@/lib/api";
import MessageBubble from "@/components/MessageBubble";
import ErrorMessage from "@/components/ErrorMessage";

export default function ChatWindow({ conversationId }) {
    const [messages, setMessages] = useState([]);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const bottomRef = useRef(null);

    // Load the history of this conversation
    useEffect(() => {
        apiRequest(`/conversation/${conversationId}/messages`)
            .then((data) => setMessages(data.sort((a, b) => a.id - b.id)))
            .catch((error) => setError(error.message))
            .finally(() => setLoading(false));
    }, [conversationId]);

    // Scroll to the newest message
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ block: "nearest" });
    }, [messages, sending]);

    async function handleSend(event) {
        event.preventDefault();
        const text = question.trim();
        if (!text || sending) return;

        setError("");
        setQuestion("");
        setSending(true);

        // Show the question immediately, before the answer arrives
        const tempId = `user-${Date.now()}`;
        setMessages((old) => [...old, { id: tempId, role: "user", content: text }]);

        try {
            const data = await apiRequest("/llm/chat", {
                method: "POST",
                body: JSON.stringify({ conversation_id: conversationId, question: text }),
            });

            setMessages((old) => [
                ...old,
                { id: `ai-${Date.now()}`, role: "assistant", content: data.answer, sources: data.sources },
            ]);
        } catch (error) {
            setError(error.message);
            setMessages((old) => old.filter((m) => m.id !== tempId));
            setQuestion(text); // so the user can retry
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="flex h-full flex-col bg-slate-50/50">
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                {loading && (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                        <span>Loading messages...</span>
                    </div>
                )}
                {!loading && messages.length === 0 && (
                    <div className="flex h-full min-h-[12rem] items-center justify-center">
                        <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-4 text-center text-sm text-slate-500">
                            Ask a question about your documents.
                        </p>
                    </div>
                )}
                {messages.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                ))}
                {sending && (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                        <span>Thinking...</span>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            <div className="space-y-2 border-t border-slate-200/80 bg-white p-3 sm:p-4">
                <ErrorMessage message={error} />
                <form onSubmit={handleSend} className="flex gap-2">
                    <input
                        value={question}
                        maxLength={5000}
                        aria-label="Your question"
                        placeholder="Type your question"
                        disabled={loading}
                        onChange={(e) => setQuestion(e.target.value)}
                        className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
                    />
                    <button
                        type="submit"
                        disabled={sending || loading}
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:px-5"
                    >
                        <Send className="h-4 w-4" />
                        <span className="hidden sm:inline">Send</span>
                    </button>
                </form>
            </div>
        </div>
    );
}