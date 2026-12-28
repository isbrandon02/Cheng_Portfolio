"use server";

import { isPlaceholder, site } from "@/content/site";

type Field = "name" | "email" | "message";
type Values = Record<Field, string> & { kinds: string[] };

export type OrderState = {
  status: "idle" | "invalid" | "failed" | "mailto" | "sent";
  values?: Values;
  errors?: Partial<Record<Field, string>>;
  /** Present on "mailto" when a public email address is set. */
  mailto?: string;
  fortune?: string;
  lucky?: number[];
};

const limits: Record<Field, number> = { name: 100, email: 200, message: 3000 };
const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

function received(): OrderState {
  const lucky = new Set<number>();
  while (lucky.size < 6) lucky.add(1 + Math.floor(Math.random() * 49));
  return {
    status: "sent",
    fortune: site.fortunes[Math.floor(Math.random() * site.fortunes.length)],
    lucky: [...lucky].sort((a, b) => a - b),
  };
}

export async function placeOrder(_previous: OrderState, data: FormData): Promise<OrderState> {
  // Only bots fill in the hidden field. Let them think it worked.
  if (text(data, "website")) return received();

  const values: Values = {
    name: text(data, "name").replace(/\s+/g, " "),
    email: text(data, "email"),
    message: text(data, "message"),
    kinds: data.getAll("kind").map(String).filter((kind) => site.form.kinds.includes(kind)),
  };

  const copy = site.form.errors;
  const errors: OrderState["errors"] = {};
  if (!values.name) errors.name = copy.name;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = copy.email;
  if (!values.message) errors.message = copy.message;
  for (const field of ["name", "email", "message"] as const) {
    if (values[field].length > limits[field]) errors[field] = copy.tooLong;
  }
  if (Object.keys(errors).length > 0) return { status: "invalid", values, errors };

  const subject = `New order from ${values.name}${values.kinds.length ? `: ${values.kinds.join(", ")}` : ""}`;
  const body = `${values.message}\n\n${values.name}\n${values.email}`;

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    const to = site.links.email;
    return {
      status: "mailto",
      values,
      mailto: isPlaceholder(to)
        ? undefined
        : `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [CONTACT_TO_EMAIL],
        reply_to: values.email,
        subject,
        text: body,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Resend responded ${response.status}: ${await response.text()}`);
  } catch (error) {
    console.error("Contact email failed.", error);
    return { status: "failed", values };
  }
  return received();
}
