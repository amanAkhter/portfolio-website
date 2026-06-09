"use client";

import { useState } from "react";
import { toast } from "sonner";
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
import type { ResumeRequest, ResumeRequestStatus } from "@/types/resume";
import { updateResumeRequestStatus } from "./actions";

type ResumeRequestsManagerProps = {
  initial: ResumeRequest[];
};

const STATUS_VARIANT: Record<
  ResumeRequestStatus,
  "outline" | "default" | "destructive"
> = {
  new: "outline",
  sent: "default",
  declined: "destructive",
};

export function ResumeRequestsManager({ initial }: ResumeRequestsManagerProps) {
  const [items, setItems] = useState(initial);

  async function handleStatus(id: string, status: ResumeRequestStatus) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
    try {
      await updateResumeRequestStatus(id, status);
    } catch {
      toast.error("Failed to update status");
      setItems(initial);
    }
  }

  return (
    <div>
      <h1 className="text-heading text-foreground">Résumé requests</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Logged whenever the résumé is private and someone asks for it.
      </p>

      {items.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No requests yet.</p>
      ) : (
        <div className="mt-6 rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Requested</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-48" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <p className="text-foreground">{item.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {item.email}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-xs">{item.reason}</TableCell>
                  <TableCell>
                    {new Date(item.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[item.status]}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={item.status === "sent"}
                        onClick={() => handleStatus(item.id, "sent")}
                      >
                        Mark sent
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={item.status === "declined"}
                        onClick={() => handleStatus(item.id, "declined")}
                      >
                        Decline
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
