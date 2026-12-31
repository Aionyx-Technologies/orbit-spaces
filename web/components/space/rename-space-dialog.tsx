"use client";

import { useState, type SubmitEvent } from "react";
import { toast } from "sonner";
import { useSWRConfig } from "swr";

import { ErrorNotice } from "@/components/common/error-notice";
import type {
  RenameSpaceDialogProps,
  RenameSpaceFormProps,
} from "@/components/space/rename-space-dialog.types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, describeError, SPACES_KEY } from "@/lib/api";
import { redirectIfUnauthenticated } from "@/lib/auth-redirect";
import { SPACE_NAME_MAX } from "@/lib/constants";

function nameProblem(name: string): string | null {
  if (name === "") {
    return "Enter a name for the space.";
  }
  // Counted in code points, as the server does.
  if ([...name].length > SPACE_NAME_MAX) {
    return `Use ${SPACE_NAME_MAX} characters or fewer.`;
  }
  return null;
}

// Mounted only while the dialog is open, so it always starts from the current name.
function RenameSpaceForm({ spaceId, spaceName, onOpenChange, onRenamed }: RenameSpaceFormProps) {
  const { mutate } = useSWRConfig();
  const [name, setName] = useState(spaceName);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) {
      return;
    }
    const trimmed = name.trim();
    const problem = nameProblem(trimmed);
    setError(problem);
    if (problem) {
      return;
    }
    setPending(true);
    try {
      const renamed = await api.spaces.rename(spaceId, trimmed);
      onRenamed?.(renamed.name);
      toast.success("Space renamed");
      onOpenChange(false);
      // Fetched here because the Spaces list is not on screen to refresh itself.
      void mutate(SPACES_KEY, api.spaces.list(), { revalidate: false }).catch(() => undefined);
    } catch (failure) {
      if (!redirectIfUnauthenticated(failure)) {
        setError(describeError(failure));
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="space-name">Space name</Label>
        <Input
          id="space-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="off"
          aria-invalid={error !== null}
        />
      </div>
      <ErrorNotice message={error} />
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RenameSpaceDialog({ open, onOpenChange, ...form }: RenameSpaceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename space</DialogTitle>
          <DialogDescription>Everyone in the space sees the new name.</DialogDescription>
        </DialogHeader>
        <RenameSpaceForm {...form} onOpenChange={onOpenChange} />
      </DialogContent>
    </Dialog>
  );
}
