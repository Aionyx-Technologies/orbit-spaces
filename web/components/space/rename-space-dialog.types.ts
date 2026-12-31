export type RenameSpaceDialogProps = Readonly<{
  spaceId: string;
  spaceName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRenamed?: (name: string) => void;
}>;

export type RenameSpaceFormProps = Omit<RenameSpaceDialogProps, "open">;
