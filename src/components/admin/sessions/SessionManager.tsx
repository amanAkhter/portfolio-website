"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DeleteConfirmButton } from "@/components/admin/DeleteConfirmButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ADMIN_ROUTES } from "@/constants";
import type { AdminSession } from "@/types/admin";

type SessionManagerProps = {
  initial: AdminSession[];
};

export function SessionManager({ initial }: SessionManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);

  async function handleDelete(session: AdminSession) {
    const res = await fetch(`/api/admin/sessions/${session.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Failed to revoke session");
      return;
    }
    setItems((prev) => prev.filter((s) => s.id !== session.id));
    if (session.current) {
      router.push(ADMIN_ROUTES.login);
      router.refresh();
    }
  }

  async function handleLogoutEverywhere() {
    const res = await fetch("/api/auth/session/all", { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to log out everywhere");
      return;
    }
    router.push(ADMIN_ROUTES.login);
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-heading text-foreground">Sessions</h1>
        <Button variant="outline" size="sm" onClick={handleLogoutEverywhere}>
          Log out everywhere
        </Button>
      </div>

      <div className="mt-6 rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Device</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Last active</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((session) => (
              <TableRow key={session.id}>
                <TableCell>
                  {session.deviceLabel}
                  {session.current ? (
                    <Badge className="ml-2" variant="outline">
                      This device
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell>
                  {new Date(session.createdAt).toLocaleString()}
                </TableCell>
                <TableCell>
                  {new Date(session.lastActiveAt).toLocaleString()}
                </TableCell>
                <TableCell>
                  <DeleteConfirmButton
                    itemLabel={session.deviceLabel}
                    onDelete={() => handleDelete(session)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
