"use client";

import { useState } from "react";
import { MessageSquare, Plus, Trash2 } from "lucide-react";

export default function ConversationList({ conversations, activeId, onSelect, onCreate, onDelete }) {
    const [title, setTitle] = useState("");

    function handleSubmit(event) {
        event.preventDefault();
        onCreate(title.trim() || "New chat");
        setTitle("");
    }

    return (
        <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Conversations</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {conversations.length}
                </span>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                    value={title}
                    maxLength={200}
                    placeholder="Chat title"
                    aria-label="Chat title"
                    onChange={(e) => setTitle(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <button
                    type="submit"
                    aria-label="Create conversation"
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 active:scale-[0.98]"
                >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Create</span>
                </button>
            </form>

            {conversations.length === 0 ? (
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                    No conversations yet.
                </p>
            ) : (
                <ul className="max-h-64 space-y-1 overflow-y-auto pr-1">
                    {conversations.map((chat) => {
                        const isActive = chat.id === activeId;
                        return (
                            <li
                                key={chat.id}
                                className={`group flex items-center rounded-xl transition ${
                                    isActive
                                        ? "bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200/80"
                                        : "text-slate-700 hover:bg-slate-100/80"
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => onSelect(chat.id)}
                                    className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-left text-sm font-medium"
                                >
                                    <MessageSquare
                                        className={`h-4 w-4 shrink-0 ${
                                            isActive ? "text-indigo-600" : "text-slate-400"
                                        }`}
                                    />
                                    <span className="truncate">{chat.title}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(chat.id)}
                                    aria-label={`Delete ${chat.title}`}
                                    className="mr-1.5 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}