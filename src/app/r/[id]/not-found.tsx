import Link from "next/link";

export default function NotFound() {
  return (
    <section className="theme-warm dots">
      <div className="mx-auto max-w-3xl px-5 py-20">
        <h1 className="display text-5xl">
          That report <span className="marker">isn&apos;t here</span>
        </h1>
        <p className="mt-5 text-lg">The link may be mistyped or the report was never saved. Reports are looked up by their exact link.</p>
        <Link href="/#calculator" className="btn mt-8">
          Make a new report
        </Link>
      </div>
    </section>
  );
}
