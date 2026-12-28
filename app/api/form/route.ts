import { validate, type FieldName, type FormKind, type FormValues } from "@/lib/form";

const fields: FieldName[] = ["firstName", "lastName", "email", "subject", "department", "date", "message"];

/** Formu sunucuda da denetler. Ders projesi olduğu için veri hiçbir yere kaydedilmez. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ ok: false }, { status: 400 });

  const kind: FormKind = body.kind === "appointment" ? "appointment" : "contact";
  const values: FormValues = {};
  for (const name of fields) if (typeof body[name] === "string") values[name] = body[name];

  const errors = validate(kind, values);
  const ok = Object.keys(errors).length === 0;
  return Response.json({ ok, errors }, { status: ok ? 200 : 422 });
}
