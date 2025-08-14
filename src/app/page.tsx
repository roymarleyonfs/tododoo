import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import HomeClient from "./home-client";

export const dynamic = "force-dynamic";

export default async function Home() {
	const cookieStore = await cookies();
	const session = cookieStore.get("td_session")?.value;
	if (!session) {
		redirect("/login");
	}

	return <HomeClient />;
}
