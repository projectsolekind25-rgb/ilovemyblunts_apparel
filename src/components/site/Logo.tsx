import { cn } from "@/lib/utils";
import logoAsset from "@/assets/ilovemyblunts-logo.webp.asset.json";

interface LogoProps {
  className?: string | undefined;
  alt?: string;
}

export function Logo({ className, alt = "iLovemyblunts" }: LogoProps) {
  return (
    <img
      src={logoAsset.url}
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
