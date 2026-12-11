import Link from "next/link";
import { Container } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <Container className="py-28">
      <p className="font-mono text-[12px] text-muted">404</p>
      <h1 className="mt-4 text-4xl tracking-tight">That page is not on the site.</h1>
      <p className="mt-4 text-muted">The public pages are the workflow, the sample project, and the enquiry forms.</p>
      <p className="mt-6">
        <Link href="/" className="underline decoration-border underline-offset-4">
          Back to the front
        </Link>
      </p>
    </Container>
  );
}
