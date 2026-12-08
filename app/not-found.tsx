import Link from "next/link";

export default function NotFound() {
    return (
        <section className="flex min-h-[60vh] w-full flex-col items-center justify-center text-center gap-4">
            <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                404
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tighter text-foreground">
                Page not found
            </h1>
            <p className="max-w-sm text-sm text-muted-foreground">
                The page you are looking for does not exist.
            </p>
            <Link
                href="/"
                className="mt-2 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium shadow hover:bg-primary/90 transition-colors"
            >
                Back home
            </Link>
        </section>
    );
}
