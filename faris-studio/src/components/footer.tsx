import { site } from "@/content/site";
import { MotionToggle } from "./motion-toggle";

export function Footer() {
  return (
    <footer className="container-page flex flex-wrap items-center justify-between gap-4 py-8 text-[#fff3d6] [--switch-gap:#24403f]">
      <p className="text-sm font-semibold">© {new Date().getFullYear()} {site.name}. All Rights Reserved</p>
      <MotionToggle />
    </footer>
  );
}
