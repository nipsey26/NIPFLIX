"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

export default function NavbarWrapper() {
  const pathname = usePathname();
  const immersiveRoutes = ["/login", "/register", "/admin-login"];

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/player/") ||
    immersiveRoutes.includes(pathname)
  ) {
    return null;
  }

  return <Navbar />;
}
