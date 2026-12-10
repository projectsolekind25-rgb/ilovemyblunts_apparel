import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string | undefined;
  alt?: string;
}

export function Logo({ className, alt = "iLovemyblunts" }: LogoProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}Logo.webp`}
      onError={(e) => {
        // Fallback to PNG if WebP has not yet been pushed to GitHub
        const target = e.currentTarget;
        if (!target.src.endsWith("Logo.png")) {
          target.src = `${import.meta.env.BASE_URL}Logo.png`;
        }
      }}
      alt={alt}
      width={480}
      height={160}
      className={cn("h-8 w-auto object-contain sm:h-9", className)}
      loading="eager"
      decoding="async"
      fetchPriority="high"
    />
  );
}

export function Wordmark({ className }: { className?: string }) {
  return <Logo className={className} />;
}

export function LogoMark({ className }: { className?: string }) {
  return <Logo className={cn("h-10 w-auto sm:h-12", className)} />;
}

