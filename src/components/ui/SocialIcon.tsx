import { siFacebook, siInstagram, siThreads, siTiktok, siX, siYoutube } from "simple-icons";

const ICONS: Record<string, { path: string }> = {
  Instagram: siInstagram,
  Facebook: siFacebook,
  YouTube: siYoutube,
  TikTok: siTiktok,
  Threads: siThreads,
  X: siX,
};

export function SocialIcon({ name, className = "size-4" }: { name: string; className?: string }) {
  const icon = ICONS[name];
  if (!icon) return null;
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}
