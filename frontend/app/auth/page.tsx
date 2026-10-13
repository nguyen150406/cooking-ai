import type { Metadata } from "next";

import { AuthFlow } from "./auth-flow";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function AuthPage() {
  return <AuthFlow />;
}
