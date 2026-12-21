import { NextRequest } from "next/server";
import { forwardForm } from "@/lib/http/forward-form.server";

/**
 * Sets an album's cover from an uploaded image; with {@code ?side=back}, the back of a record's sleeve. The server
 * checks the role, the size and that it is an image.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const side = request.nextUrl.searchParams.get("side") === "back" ? "back-cover" : "cover";

  return forwardForm(request, (await params).id, (id) => `/api/albums/${id}/${side}`);
}
