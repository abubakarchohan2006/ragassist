// design 
"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthField({
    label,
    type = "text",
    value,
    onChange,
    icon: Icon,
    placeholder,
    minLength,
    required = true,
    autoComplete,
}) {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const resolvedType = isPassword && showPassword ? "text" : type;

    return (
        <label className="block text-sm font-medium text-slate-700">
            <span>{label}</span>
            <div className="relative mt-1.5">
                {Icon && (
                    <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                )}

                <input
                    type={resolvedType}
                    required={required}
                    value={value}
                    minLength={minLength}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    onChange={onChange}
                    className={`w-full rounded-xl border border-slate-300/90 bg-slate-50/50 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 ${
                        Icon ? "pl-10" : "pl-4"
                    } ${isPassword ? "pr-11" : "pr-4"}`}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600"
                    >
                        {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                        ) : (
                            <Eye className="h-4 w-4" />
                        )}
                    </button>
                )}
            </div>
        </label>
    );
}