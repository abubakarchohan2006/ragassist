import { FileText, Sparkles, User } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function MessageBubble({ message }) {
    const isUser = message.role === "user";

    return (
        <div className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
            {!isUser && (
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-600/20">
                    <Sparkles className="h-4 w-4" />
                </span>
            )}

            <div
                className={`max-w-[88%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] ${
                    isUser
                        ? "rounded-tr-sm bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                        : "rounded-tl-sm border border-slate-200/80 bg-white text-slate-800 shadow-xs"
                }`}
            >
                <p className="whitespace-pre-wrap">{message.content}</p>

                {message.sources?.length > 0 && (
                    <div
                        className={`mt-3 space-y-1.5 border-t pt-2.5 text-xs ${
                            isUser ? "border-indigo-400/40 text-indigo-50" : "border-slate-200/80 text-slate-600"
                        }`}
                    >
                        <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wide opacity-90">
                            <FileText className="h-3.5 w-3.5" />
                            Sources ({message.sources.length})
                        </p>

                        {message.sources.map((source) => (
                            <details
                                key={`${source.document_id}-${source.chunk_index}`}
                                className={`rounded-lg border px-2.5 py-1.5 ${
                                    isUser
                                        ? "border-indigo-400/30 bg-indigo-700/40"
                                        : "border-slate-200/70 bg-slate-50"
                                }`}
                            >
                                <summary className="cursor-pointer font-medium">
                                    {source.filename} · chunk {source.chunk_index + 1} (
                                    {source.similarity.toFixed(2)})
                                </summary>
                                <p
                                    className={`mt-1.5 whitespace-pre-wrap text-xs ${
                                        isUser ? "text-indigo-100" : "text-slate-600"
                                    }`}
                                >
                                    {source.content}
                                </p>
                            </details>
                        ))}
                    </div>
                )}
            </div>

            {isUser ? (
                <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                <div className="space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
            )}
        </div>
    );
}