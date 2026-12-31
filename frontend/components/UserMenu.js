"use client";
// for design 

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { LayoutDashboard, LogOut, ChevronDown } from "lucide-react";

export default function UserMenu({ user, handleLogout, onAction }) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : "U";

    return (
        <div className="relative" ref={menuRef}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-label="Open account menu"
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 py-1 pl-1.5 pr-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/60 sm:pr-3"
            >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-semibold text-white">
                    {initials}
                </span>
                <span className="hidden max-w-[160px] truncate lg:block">
                    {user.email}
                </span>
                <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-60 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/5">
                    <div className="border-b border-slate-100 px-3 py-2">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                            Account
                        </p>
                        <p className="mt-0.5 truncate text-sm font-medium text-slate-800">
                            {user.email}
                        </p>
                    </div>

                    <Link
                        href="/dashboard"
                        onClick={() => {
                            setOpen(false);
                            onAction?.();
                        }}
                        className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
                    >
                        <LayoutDashboard className="h-4 w-4 text-slate-500" />
                        Dashboard
                    </Link>

                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false);
                            onAction?.();
                            handleLogout();
                        }}
                        className="mt-0.5 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                        <LogOut className="h-4 w-4" />
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
}