import { cn } from "@/lib/utils";

type PageHeaderProps = {
  code?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
};

/** Shared top-of-page header used by every tool page. */
export function PageHeader({ code, eyebrow, title, description, className, children }: PageHeaderProps) {
  return (
    <section className={cn("border-b", className)}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        {(code || eyebrow) && (
          <p className="label-tactical mb-3">
            {code && <span className="text-primary">{code}</span>}
            {code && eyebrow && <span className="mx-2 text-border">{"//"}</span>}
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
