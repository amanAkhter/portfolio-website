"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ADMIN_ROUTES } from "@/constants";
import {
  signOutCurrentDevice,
  signOutEverywhere,
} from "@/handlers/firebase/services/authService";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handle(action: () => Promise<void>) {
    setPending(true);
    await action();
    router.push(ADMIN_ROUTES.login);
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={pending}>
          Sign out
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => handle(signOutCurrentDevice)}>
          This device
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => handle(signOutEverywhere)}>
          Everywhere
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
