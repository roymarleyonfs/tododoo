import { NextRequest, NextResponse } from "next/server";

export function parseSessionCookie(cookie: string | undefined): { userId: string; role: string } | null {
	if (!cookie) return null;
	const [userId, role] = cookie.split(":");
	if (!userId || !role) return null;
	return { userId, role };
}

export function middleware(req: NextRequest) {
	const { pathname } = req.nextUrl;

	// Only guard app routes; allow assets and API
	if (
		pathname.startsWith("/_next") ||
		pathname.startsWith("/api") ||
		pathname === "/favicon.ico"
	) {
		return NextResponse.next();
	}

	const session = parseSessionCookie(req.cookies.get("td_session")?.value);

	// If not logged in, force to /login for any protected page
	if (!session && pathname !== "/login") {
		const url = req.nextUrl.clone();
		url.pathname = "/login";
		return NextResponse.redirect(url);
	}

	// If logged in and trying to access /login, send to home
	if (session && pathname === "/login") {
		const url = req.nextUrl.clone();
		url.pathname = "/";
		return NextResponse.redirect(url);
	}

	return NextResponse.next();
}

export const config = {
	matcher: "/:path*",
};



