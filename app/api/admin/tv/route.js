import { requireTvApiSession } from "@/lib/auth/api-guards";
import { loadTvEmbed, loadTvPostMetadata, parseTvPostLink } from "@/lib/tv-post";
import { getTvMaintenance, listTvPosts, editTv, TvMigrationRequiredError } from "@/lib/tv-store";

const fail = (error, status) => Response.json({ success: false, error }, { status });

export async function GET() {
  const guard = await requireTvApiSession("read");
  if (!guard.ok) return guard.response;
  try {
    const [maintenance, posts] = await Promise.all([getTvMaintenance(), listTvPosts()]);
    return Response.json({ success: true, maintenance, posts });
  } catch (error) {
    console.error("[admin-tv] read failed", error.message);
    return fail("La configuration TV est indisponible.", 503);
  }
}

export async function PATCH(request) {
  const guard = await requireTvApiSession("maintenance");
  if (!guard.ok) return guard.response;
  const data = await request.json().catch(() => null);
  if (typeof data?.enabled !== "boolean") return fail("L’état de maintenance est invalide.", 400);
  try {
    await editTv(guard.session.user.id, "maintenance", { enabled: data.enabled });
    return Response.json({ success: true, maintenance: data.enabled });
  } catch (error) {
    console.error("[admin-tv] maintenance failed", error.message);
    if (error instanceof TvMigrationRequiredError) return fail(error.message, 503);
    return fail("Impossible d’enregistrer le mode maintenance TV.", 503);
  }
}

export async function POST(request) {
  const guard = await requireTvApiSession("publish");
  if (!guard.ok) return guard.response;
  const data = await request.json().catch(() => null);
  const post = parseTvPostLink(data?.url);
  if (!post) return fail("Colle le lien d’une publication de @Z0LimitTV sur X.", 400);
  let record;
  try {
    record = await loadTvEmbed(post);
  } catch (error) {
    return fail(error.message.startsWith("X ") || error.message.startsWith("Seules ")
      ? error.message : "X n’a pas renvoyé de publication exploitable. Réessaie dans quelques minutes.", 422);
  }
  if (data.verifyOnly === true) return Response.json({ success: true, post: record });
  try {
    Object.assign(record, await loadTvPostMetadata(post));
    const event = await editTv(guard.session.user.id, "publish", record);
    return Response.json({ success: true, event, post: record });
  } catch (error) {
    console.error("[admin-tv] publish failed", error.message);
    if (error instanceof TvMigrationRequiredError) return fail(error.message, 503);
    return fail("Impossible d’enregistrer cette publication.", 503);
  }
}

export async function DELETE(request) {
  const guard = await requireTvApiSession("remove");
  if (!guard.ok) return guard.response;
  const data = await request.json().catch(() => null);
  if (typeof data?.id !== "string" || !/^[1-9][0-9]{0,19}$/.test(data.id)) {
    return fail("L’identifiant de la publication est invalide.", 400);
  }
  try {
    await editTv(guard.session.user.id, "remove", { tweet_id: data.id });
    return Response.json({ success: true });
  } catch (error) {
    console.error("[admin-tv] removal failed", error.message);
    if (error instanceof TvMigrationRequiredError) return fail(error.message, 503);
    return fail("Impossible de retirer cette publication.", 503);
  }
}
