import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CircleCheckIcon } from "lucide-react";

import { MamLogo } from "@/components/brand/mam-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient } from "@/lib/supabase/server";

import { signOut } from "./actions";

// Temporary home for task 0.7a: proves the backend accepts the session.
// The real "Hôm nay" screen (bản F) arrives with pantry and meal plans.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-14 pb-10">
      <div className="flex items-center gap-2.5">
        <MamLogo className="size-8" />
        <span className="font-heading text-[22px] tracking-[-0.3px]">Mâm</span>
      </div>
      <h1 className="mt-18 font-heading text-[34px] tracking-[-0.5px]">
        Chào bạn
      </h1>
      <Suspense fallback={<Skeleton className="mt-6 h-28 rounded-xl" />}>
        <Account />
      </Suspense>
      <p className="mt-4.5 text-[15px] leading-normal text-muted-foreground">
        Màn Hôm nay, thực đơn và kho bếp sẽ có ở các bước sau.
      </p>
      <form action={signOut} className="mt-7">
        <Button type="submit" variant="outline" size="lg" className="w-full">
          Đăng xuất
        </Button>
      </form>
    </main>
  );
}

async function Account() {
  await connection(); // per-request: reads the session, calls the backend
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth");

  // getClaims() just verified this token; the backend verifies it again.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const response = await fetch(`${process.env.API_URL}/me`, {
    headers: { Authorization: `Bearer ${session?.access_token}` },
    cache: "no-store",
  }).catch(() => null);

  if (!response?.ok) {
    return (
      <Card className="mt-6">
        <CardContent className="text-[15px] leading-normal">
          Chưa kết nối được máy chủ. Thử tải lại trang sau ít phút.
        </CardContent>
      </Card>
    );
  }

  const me: { email: string } = await response.json();
  return (
    <Card className="mt-6">
      <CardContent className="flex flex-col gap-1">
        <p className="text-muted-foreground">Đang đăng nhập</p>
        <p className="text-lg font-semibold break-all">{me.email}</p>
        <p className="mt-1.5 flex items-center gap-1.5 font-medium text-success">
          <CircleCheckIcon className="size-4" aria-hidden="true" />
          Máy chủ đã xác nhận
        </p>
      </CardContent>
    </Card>
  );
}
