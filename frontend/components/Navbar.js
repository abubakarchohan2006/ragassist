"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, Menu, X, LogOut } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import UserMenu from "@/components/UserMenu";

export default function Navbar() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    async function handleLogout() {
        try {
            await logout();
            router.push("/login");
        } catch (error) {
            alert(error.message);
        }
    }

    const navLinkClass = (href) =>
        `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            pathname === href
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`;

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
            <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
                {/* Brand */}
                <Link href="/" className="group flex shrink-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-600/25 transition-transform duration-200 group-hover:scale-105">
                        <Sparkles className="h-4 w-4" />
                    </span>
                    <span className="bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-600 bg-clip-text text-lg font-bold tracking-tight text-transparent sm:text-xl">
                        RAGAssist
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden items-center gap-2 md:flex">
                    <Link href="/" className={navLinkClass("/")}>
                        Home
                    </Link>

                    {loading ? (
                        <div className="flex items-center gap-2 pl-1">
                            <div className="h-8 w-20 animate-pulse rounded-lg bg-slate-200" />
                            <div className="h-8 w-8 animate-pulse rounded-full bg-slate-200" />
                        </div>
                    ) : user ? (
                        <>
                            <Link href="/dashboard" className={navLinkClass("/dashboard")}>
                                Dashboard
                            </Link>
                            <UserMenu user={user} handleLogout={handleLogout} />
                        </>
                    ) : (
                        <div className="flex items-center gap-2 pl-1">
                            <Link
                                href="/login"
                                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                                Login
                            </Link>

                            <Link
                                href="/register"
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.99]"
                            >
                                Register
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Right Controls */}
                <div className="flex items-center gap-2 md:hidden">
                    {!loading && user && (
                        <UserMenu
                            user={user}
                            handleLogout={handleLogout}
                            onAction={() => setMobileOpen(false)}
                        />
                    )}

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-expanded={mobileOpen}
                        aria-label="Toggle navigation menu"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100"
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </nav>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="border-t border-slate-200/80 bg-white px-4 py-3 md:hidden">
                    <div className="flex flex-col gap-1">
                        <Link href="/" className={navLinkClass("/")}>
                            Home
                        </Link>

                        {loading ? (
                            <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
                        ) : user ? (
                            <>
                                <Link href="/dashboard" className={navLinkClass("/dashboard")}>
                                    Dashboard
                                </Link>
                                <div className="mt-2 border-t border-slate-100 pt-2">
                                    <p className="truncate px-3 py-1 text-xs text-slate-500">
                                        {user.email}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMobileOpen(false);
                                            handleLogout();
                                        }}
                                        className="mt-1 flex w-full items-center gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-100"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                                <Link
                                    href="/login"
                                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-indigo-700"
                                >
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}