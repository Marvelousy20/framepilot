import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { removeContact, removeIntake } from "@/lib/actions/public";
import { canReadQueue } from "@/lib/authz";
import { listContacts, listIntakes } from "@/lib/enquiries";
import { labelFor, deliveryFormats, enquiryCategories, runtimeBands, scriptReadinessOptions, voReadinessOptions } from "@/lib/validation";
import { brand } from "@/config/brand";
import { requireUser } from "@/lib/session";
import Link from "next/link";

export const instant = false;
export const metadata: Metadata = { title: "Intake queue", robots: { index: false, follow: false } };

export default function QueuePage() {
  return (
    <Suspense fallback={<p className="p-8">Loading the queue…</p>}>
      <Queue />
    </Suspense>
  );
}

async function Queue() {
  const user = await requireUser();
  if (!canReadQueue(user.id)) notFound();
  const intakes = listIntakes();
  const contacts = listContacts();
  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-8">
      <p className="text-[14px]"><Link href="/app/projects">Back to projects</Link></p>
      <h1 className="mt-4 text-3xl tracking-tight">Intake queue</h1>
      <p className="mt-2 text-[15px] text-muted">These rows are the messages for {brand.email}. They are stored on this server. This server does not relay them to a mailbox, so the queue is where they are read. Deleting a row removes it.</p>
      <h2 className="mt-10 text-xl">Project requests</h2>
      <ul className="mt-4 space-y-6">
        {intakes.length === 0 ? <li className="text-muted">No project requests.</li> : null}
        {intakes.map((item) => (
          <li key={item.id} className="border-t border-border pt-4 text-[14px]">
            <p className="font-mono">{item.reference}</p>
            <p className="mt-2">{item.name} · {item.email}</p>
            <p>{item.channel_url}</p>
            <p>{labelFor(runtimeBands, item.runtime_band)} · {item.desired_date}</p>
            <p>{labelFor(scriptReadinessOptions, item.script_readiness)} · {labelFor(voReadinessOptions, item.vo_readiness)}</p>
            <p>{labelFor(deliveryFormats, item.delivery_format)}{item.script_support ? " · Script support requested" : ""}</p>
            <p className="mt-2">{item.project_goal}</p>
            {item.context ? <p className="mt-2 text-muted">{item.context}</p> : null}
            <form action={removeIntake} className="mt-3">
              <input type="hidden" name="id" value={item.id} />
              <button className="btn btn-secondary" type="submit">Delete request</button>
            </form>
          </li>
        ))}
      </ul>
      <h2 className="mt-12 text-xl">Contact messages</h2>
      <ul className="mt-4 space-y-6">
        {contacts.length === 0 ? <li className="text-muted">No messages.</li> : null}
        {contacts.map((item) => (
          <li key={item.id} className="border-t border-border pt-4 text-[14px]">
            <p className="font-mono">{item.reference}</p>
            <p className="mt-2">{item.name} · {item.email} {item.organisation ? `· ${item.organisation}` : ""}</p>
            <p>{labelFor(enquiryCategories, item.category)} · {item.subject}</p>
            <p className="mt-2">{item.message}</p>
            <form action={removeContact} className="mt-3">
              <input type="hidden" name="id" value={item.id} />
              <button className="btn btn-secondary" type="submit">Delete message</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
