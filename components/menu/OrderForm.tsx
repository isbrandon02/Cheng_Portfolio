"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { placeOrder, type OrderState } from "@/app/actions";
import { site } from "@/content/site";

const copy = site.form;

export function OrderForm() {
  const [state, action, pending] = useActionState<OrderState, FormData>(placeOrder, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "invalid") form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const field = (name: "name" | "email" | "message") => ({
    id: `order-${name}`,
    name,
    defaultValue: state.values?.[name] ?? "",
    required: true,
    className: "order-field",
    "aria-invalid": Boolean(state.errors?.[name]),
    "aria-describedby": state.errors?.[name] ? `order-${name}-error` : undefined,
  });

  const error = (name: "name" | "email" | "message") =>
    state.errors?.[name] && (
      <p id={`order-${name}-error`} className="mt-1.5 text-sm text-accent">
        {state.errors[name]}
      </p>
    );

  return (
    <div id="order-form" className="scroll-mt-10">
      <form ref={form} action={action} noValidate className="order-pad" aria-labelledby="order-title">
        <div className="mono-label flex justify-between gap-4 border-b border-dashed border-dash pb-3">
          <h3 id="order-title">{copy.title}</h3>
          <span className="text-accent">{copy.number}</span>
        </div>

        <fieldset className="mt-6">
          <legend className="font-display text-2xl">{copy.kindLegend}</legend>
          <div className="mt-2 flex flex-wrap gap-x-6">
            {copy.kinds.map((kind) => (
              <label key={kind} className="flex min-h-11 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  name="kind"
                  value={kind}
                  defaultChecked={state.values?.kinds.includes(kind)}
                  className="size-4 accent-accent"
                />
                {kind}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <div>
            <label htmlFor="order-name" className="mono-label text-muted">
              {copy.name}
            </label>
            <input {...field("name")} type="text" autoComplete="name" maxLength={100} />
            {error("name")}
          </div>
          <div>
            <label htmlFor="order-email" className="mono-label text-muted">
              {copy.email}
            </label>
            <input {...field("email")} type="email" autoComplete="email" maxLength={200} />
            {error("email")}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="order-message" className="mono-label text-muted">
              {copy.message}
            </label>
            <textarea {...field("message")} rows={3} maxLength={3000} />
            {error("message")}
          </div>
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor="order-website">{copy.honeypot}</label>
          <input id="order-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button type="submit" className="order-submit" disabled={pending}>
          {pending ? copy.sending : copy.submit}
        </button>
      </form>

      <div role="status">
        {!pending && state.status === "invalid" && <p className="mt-4 text-accent">{copy.errors.summary}</p>}
        {!pending && state.status === "failed" && <p className="mt-4 text-accent">{copy.errors.failed}</p>}
        {!pending && state.status === "mailto" && (
          <div className="mt-4">
            <p>{state.mailto ? copy.mailto.note : copy.mailto.unavailable}</p>
            <a className="text-link" href={state.mailto ?? site.links.linkedin}>
              {state.mailto ? copy.mailto.link : site.search.actions.linkedin}
            </a>
          </div>
        )}
        {!pending && state.status === "sent" && (
          <PrintedReceipt fortune={state.fortune ?? ""} lucky={state.lucky ?? []} />
        )}
      </div>
    </div>
  );
}

function PrintedReceipt({ fortune, lucky }: { fortune: string; lucky: number[] }) {
  const [flipped, setFlipped] = useState(false);
  const receipt = copy.receipt;
  return (
    <div className="mx-6">
      <div className="printer">
        <div>
          <div className="printed">
            <p className="font-display text-3xl">{receipt.title}</p>
            <p className="mt-1 text-muted">{receipt.body}</p>
          </div>
        </div>
      </div>
      <button type="button" className="fortune" onClick={() => setFlipped(!flipped)}>
        <span className="mono-label text-accent">{flipped ? receipt.luckyLabel : receipt.fortuneLabel}</span>
        <span
          className={`flex min-h-14 items-center ${flipped ? "font-mono text-lg" : "font-display text-2xl leading-tight italic"}`}
        >
          {flipped ? lucky.join("  ·  ") : fortune}
        </span>
        <span className="text-sm text-muted underline underline-offset-4">{receipt.flip}</span>
      </button>
    </div>
  );
}
