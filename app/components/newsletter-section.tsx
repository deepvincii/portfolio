"use client";

import { useId, useState } from "react";

export function NewsletterSection() {
    const inputId = useId();
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
    const [errorMsg, setErrorMsg] = useState("");

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const trimmed = email.trim();
        if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setStatus("error");
            setErrorMsg("Please enter a valid email address.");
            return;
        }
        setErrorMsg("");
        setStatus("success");
    };

    return (
        <div className="flex min-h-0 flex-col gap-y-4">
            <h2 className="text-xl font-bold">Stay Updated</h2>
            <p className="text-muted-foreground text-sm max-w-md">
                Get occasional updates on what I&apos;m building, learning, and
                shipping.
            </p>
            {status === "success" ? (
                <p className="text-sm text-foreground max-w-md">
                    You&apos;re subscribed. Thanks for following along!
                </p>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex flex-col gap-2 max-w-md"
                >
                    <div className="flex flex-col sm:flex-row gap-2">
                        <label htmlFor={inputId} className="sr-only">
                            Email address
                        </label>
                        <input
                            id={inputId}
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="Enter your email"
                            required
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (status === "error") setStatus("idle");
                            }}
                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 flex-1"
                        />
                        <div
                            className="absolute h-0 w-0 overflow-hidden"
                            aria-hidden="true"
                        >
                            <input
                                type="text"
                                tabIndex={-1}
                                autoComplete="off"
                                name="website"
                                defaultValue=""
                            />
                        </div>
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 shrink-0 cursor-pointer"
                        >
                            Subscribe
                        </button>
                    </div>
                    {status === "error" && (
                        <p className="text-xs text-destructive">{errorMsg}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                        I promise I won&apos;t spam you.
                    </p>
                </form>
            )}
        </div>
    );
}
