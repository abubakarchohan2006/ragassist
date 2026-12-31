import { FileUp, MessageSquareText, ShieldCheck } from "lucide-react";

const features = [
    {
        icon: FileUp,
        title: "Upload Anything",
        description: "Drop in PDFs, notes, or docs and index your knowledge in seconds.",
    },
    {
        icon: MessageSquareText,
        title: "Instant Answers",
        description: "Ask questions in plain English and get grounded, cited responses.",
    },
    {
        icon: ShieldCheck,
        title: "Private Workspace",
        description: "Your documents stay tied to your account inside your dashboard.",
    },
];

export default function FeatureGrid() {
    return (
        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-4 sm:mt-20 sm:grid-cols-3 sm:gap-6">
            {features.map(({ icon: Icon, title, description }) => (
                <div
                    key={title}
                    className="group rounded-2xl border border-slate-200/80 bg-white/80 p-6 text-left shadow-sm shadow-slate-900/[0.03] backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-600/5"
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                        <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                        {title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">
                        {description}
                    </p>
                </div>
            ))}
        </div>
    );
}