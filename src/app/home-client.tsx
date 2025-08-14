"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function HomeClient() {
	const router = useRouter();
	const [isLoggingOut, setIsLoggingOut] = useState(false);

	async function handleLogout() {
		setIsLoggingOut(true);
		try {
			await fetch("/api/logout", { method: "POST" });
			router.replace("/login");
		} finally {
			setIsLoggingOut(false);
		}
	}

	return (
		<main className="min-h-[100svh] grid place-items-center p-4">
			<div className="grid gap-6 text-center">
				<h1 className="text-center text-2xl font-semibold">Hello World</h1>
				<button
					onClick={handleLogout}
					className="mx-auto inline-flex items-center justify-center rounded border px-4 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5"
					disabled={isLoggingOut}
				>
					{isLoggingOut ? "Logging out..." : "Log Out"}
				</button>
			</div>
		</main>
	);
}



