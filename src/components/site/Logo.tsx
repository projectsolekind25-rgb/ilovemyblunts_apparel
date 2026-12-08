import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  alt?: string;
}

export function Logo({ className, alt = "iLovemyblunts" }: LogoProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}Logo.png`}
      alt={alt}
      width={192}
      height={64}
      className={cn("h-8 w-auto object-contain sm:h-9", className)}
      loading="eager"
      decoding="async"
    />
  );
}

export function Wordmark({ className }: { className?: string }) {
  return <Logo className={className} />;
}

export function LogoMark({ className }: { className?: string }) {
  return <Logo className={cn("h-10 w-auto sm:h-12", className)} />;
}
