import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { toast } from "sonner";
import { KeyRound, Link2, Pencil, Trash2 } from "lucide-react";
import type { GitUser } from "@shared/types";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { cn } from "@renderer/lib/utils";

interface UserCardProps {
  user: GitUser;
  isActive: boolean;
  onActivate: () => Promise<{ ok: true } | { ok: false; error: string }>;
  onEdit: () => void;
  onDelete: () => void;
}

const HOST_CHIP_STYLES: Record<string, string> = {
  "github.com":
    "border-neutral-500/40 bg-neutral-500/10 text-neutral-600 dark:text-neutral-300",
  "gitlab.com":
    "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:text-orange-400",
  "bitbucket.org":
    "border-lime-500/40 bg-lime-500/10 text-lime-600 dark:text-lime-400",
};

const CARD_BORDER_STYLES: Record<string, string> = {
  "github.com": "border-neutral-400 hover:border-neutral-300",
  "gitlab.com": "border-orange-500 hover:border-orange-400",
  "bitbucket.org": "border-lime-500 hover:border-lime-400",
};

function HostChip({ host }: { host: string }): JSX.Element {
  const classes =
    HOST_CHIP_STYLES[host] ?? "border-border bg-muted text-muted-foreground";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ",
        classes,
      )}
    >
      <Link2 className="size-3" />
      {host}
    </span>
  );
}

/**
 * The whole card activates the profile on click (a no-op while it's already
 * active). Edit/delete stay out of the way as icon-only buttons that only
 * appear on hover, so the click target for "activate" isn't cluttered.
 */
export function UserCard({
  user,
  isActive,
  onActivate,
  onEdit,
  onDelete,
}: UserCardProps): JSX.Element {
  const [activating, setActivating] = useState(false);

  const handleActivate = async (): Promise<void> => {
    if (isActive || activating) return;
    setActivating(true);
    const result = await onActivate();
    if (!result.ok) toast.error(result.error);
    setActivating(false);
  };

  const handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleActivate();
    }
  };

  const withStopPropagation =
    (fn: () => void) =>
    (e: MouseEvent): void => {
      e.stopPropagation();
      fn();
    };

  return (
    <li>
      <Card
        role="button"
        tabIndex={0}
        aria-pressed={isActive}
        onClick={handleActivate}
        onKeyDown={handleKeyDown}
        className={cn(
          "border border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-900/70",
          "group relative flex-row items-center justify-between gap-4 p-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          isActive
            ? cn("border-dashed", CARD_BORDER_STYLES[user.sshHostName] ?? "")
            : "cursor-pointer hover:border-zinc-700 ",
          activating ? "opacity-60" : "",
        )}
      >
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{user.sshHostAlias}</span>
            <HostChip host={user.sshHostName} />
          </div>
          <span className="text-sm">
            {user.name}{" "}
            <span className="text-muted-foreground">&lt;{user.email}&gt;</span>
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="flex items-center gap-1 text-muted-foreground font-mono">
              <KeyRound className="size-3 shrink-0" />
              <span className="break-all">{user.sshKeyPath}</span>
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <Button
            variant="ghost"
            size="icon-sm"
            title="Editar"
            aria-label="Editar perfil"
            onClick={withStopPropagation(onEdit)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Eliminar"
            aria-label="Eliminar perfil"
            onClick={withStopPropagation(onDelete)}
          >
            <Trash2 />
          </Button>
        </div>
      </Card>
    </li>
  );
}
