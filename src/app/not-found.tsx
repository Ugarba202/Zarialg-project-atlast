import { ActionLink } from "@/components/ui/action-link";

export default function NotFound() {
  return (
    <section className="wrap py-16">
      <h1 className="display">Page not found</h1>
      <p className="lead my-6">This page is unavailable in the project tracker.</p>
      <ActionLink href="/">Return home</ActionLink>
    </section>
  );
}
