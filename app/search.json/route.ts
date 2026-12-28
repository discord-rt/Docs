import { searchEntries } from "@/lib/search";

export const dynamic = "force-static";
export const GET = () => Response.json(searchEntries());
