import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import FeatureGrid from "@/components/FeatureGrid";

export default function HomePage() {
    return (
        <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 px-4 py-16 sm:px-6 sm:py-24">
            {/* Subtle background glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-indigo-200/35 blur-3xl sm:h-96 sm:w-[54rem]"
            />

            <div className="relative mx-auto w-full max-w-5xl text-center">
                {/* Badge */}
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 backdrop-blur-sm sm:text-sm">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>RAGAssist — AI Knowledge Assistant</span>
                </div>

                {/* Heading */}
                <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                    Your documents.
                    <span className="mt-1 block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent sm:mt-0 sm:inline">
                        {" "}Your AI assistant.
                    </span>
                </h1>

                {/* Subtitle */}
                <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:mt-6 sm:text-lg sm:leading-8">
                    Upload your documents and interact with your knowledge using
                    an AI-powered assistant.
                </p>

                {/* CTAs */}
                <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:mt-10 sm:flex-row sm:items-center sm:gap-4">
                    <Link
                        href="/register"
                        className="group inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.99] sm:text-base"
                    >
                        Get Started
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>

                    <Link
                        href="/login"
                        className="inline-flex items-center justify-center rounded-xl border border-slate-300/90 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 sm:text-base"
                    >
                        Login
                    </Link>
                </div>

                {/* Feature Cards */}
                <FeatureGrid />
            </div>
        </section>
    );
}