import { NextResponse } from "next/server";

export async function POST(): Promise<NextResponse> {
	const res = NextResponse.json({ ok: true });
	res.cookies.set("td_session", "", {
		httpOnly: true,
		sameSite: "lax",
		path: "/",
		expires: new Date(0),
	});
	return res;
}





