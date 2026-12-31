"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sparkles, Mail, Lock, ShieldCheck, Loader2, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import ErrorMessage from "@/components/ErrorMessage";
import AuthField from "@/components/AuthField";

// One form for both login and registration
export default function AuthForm({ mode }) {
    const isRegister = mode === "register";
    const { login, register } = useAuth();
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        console.log("submit ran");

        if (!email || !password) {
            setError("Please enter your email and password.");
            return;
        }

        if (isRegister && password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }
        if (isRegister && password !== confirm) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        try {
            if (isRegister) {
                await register(email, password);
                router.push("/login");
            } else {
                const user = await login(email, password);
                if (!user) throw new Error("Login did not persist. Check your cookie settings.");
                router.push("/dashboard");
            }
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 px-4 py-12 sm:px-6">
            {/* Subtle background glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[30rem] -translate-x-1/2 rounded-full bg-indigo-200/35 blur-3xl sm:h-80 sm:w-[44rem]"
            />

            <div className="relative w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-900/[0.04] backdrop-blur-md sm:p-8">
                {/* Brand Header */}
                <div className="mb-7 text-center">
                    <Link href="/" className="mx-auto mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25 transition hover:scale-105">
                        <Sparkles className="h-5 w-5" />
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        {isRegister ? "Create your account" : "Welcome back"}
                    </h1>

                    <p className="mt-1.5 text-sm text-slate-500">
                        {isRegister
                            ? "Start uploading documents and chatting with your AI assistant."
                            : "Log in to access your RAGAssist dashboard."}
                    </p>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit(e)}
                    className="space-y-4"
                >
                    <AuthField
                        label="Email"
                        type="email"
                        value={email}
                        icon={Mail}
                        placeholder="you@example.com"
                        autoComplete="email"
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <AuthField
                        label="Password"
                        type="password"
                        value={password}
                        icon={Lock}
                        placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                        minLength={isRegister ? 8 : undefined}
                        autoComplete={isRegister ? "new-password" : "current-password"}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {isRegister && (
                        <AuthField
                            label="Confirm password"
                            type="password"
                            value={confirm}
                            icon={ShieldCheck}
                            placeholder="Re-enter your password"
                            autoComplete="new-password"
                            onChange={(e) => setConfirm(e.target.value)}
                        />
                    )}

                    <ErrorMessage message={error} />

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Please wait...
                            </>
                        ) : (
                            <>
                                {isRegister ? "Create account" : "Log in"}
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </>
                        )}
                    </button>
                </form>

                {/* Switch Mode Link */}
                <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
                    {isRegister ? "Already have an account?" : "New to RAGAssist?"}{" "}
                    <Link
                        href={isRegister ? "/login" : "/register"}
                        className="font-semibold text-indigo-600 transition hover:text-indigo-700 hover:underline"
                    >
                        {isRegister ? "Log in" : "Create an account"}
                    </Link>
                </div>
            </div>
        </section>
    );
}