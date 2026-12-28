"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type ContactState } from "@/app/actions";
import { site } from "@/content/site";

const copy = site.form;

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "invalid") form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const field = (name: "name" | "email" | "message") => ({
    id: `contact-${name}`,
    name,
    defaultValue: state.values?.[name] ?? "",
    required: true,
    className: "field",
    "aria-invalid": Boolean(state.errors?.[name]),
    "aria-describedby": state.errors?.[name] ? `contact-${name}-error` : undefined,
  });

  const error = (name: "name" | "email" | "message") =>
    state.errors?.[name] && (
      <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-accent">
        {state.errors[name]}
      </p>
    );

  return (
    <div>
      <form ref={form} action={action} noValidate aria-label={site.sections[3].title}>
        <fieldset>
          <legend className="text-sm text-muted">{copy.kindLegend}</legend>
          <div className="mt-1 flex flex-wrap gap-x-6">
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
            <label htmlFor="contact-name" className="text-sm text-muted">
              {copy.name}
            </label>
            <input {...field("name")} type="text" autoComplete="name" maxLength={100} />
            {error("name")}
          </div>
          <div>
            <label htmlFor="contact-email" className="text-sm text-muted">
              {copy.email}
            </label>
            <input {...field("email")} type="email" autoComplete="email" maxLength={200} />
            {error("email")}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="contact-message" className="text-sm text-muted">
              {copy.message}
            </label>
            <textarea {...field("message")} rows={3} maxLength={3000} />
            {error("message")}
          </div>
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor="contact-website">{copy.honeypot}</label>
          <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button type="submit" className="submit" disabled={pending}>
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
              {state.mailto ? copy.mailto.link : site.linkLabels.linkedin}
            </a>
          </div>
        )}
        {!pending && state.status === "sent" && <p className="mt-4 font-display text-2xl">{copy.sent}</p>}
      </div>
    </div>
  );
}
