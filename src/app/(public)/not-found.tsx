import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-start gap-4 py-32">
      <p className="font-mono text-sm text-brand">404</p>
      <h1 className="text-4xl font-semibold tracking-tight">This page could not be found</h1>
      <p className="text-muted-foreground">It may have been moved, unpublished or never existed.</p>
      <Button asChild className="mt-2 rounded-full">
        <Link href="/">Back to home</Link>
      </Button>
    </Container>
  );
}
