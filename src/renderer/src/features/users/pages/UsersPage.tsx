import { useState } from "react";
import { toast } from "sonner";
import type { CreateUserInput, GitUser } from "@shared/types";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { useUsers } from "../hooks/useUsers";
import { UserList } from "../components/UserList";
import { CreateUserForm } from "../components/CreateUserForm";
import { Loader2 } from "lucide-react";

type ModalState = { mode: "create" } | { mode: "edit"; user: GitUser } | null;
type ActionResult = { ok: true } | { ok: false; error: string };

export function UsersPage(): JSX.Element {
  const {
    users,
    activeUserId,
    gitStatus,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
  } = useUsers();
  const [modalState, setModalState] = useState<ModalState>(null);
  const [deleteTarget, setDeleteTarget] = useState<GitUser | null>(null);

  const handleActivate = async (id: string): Promise<ActionResult> => {
    const result = await activateUser(id);
    if (result.ok) toast.success("Perfil activado");
    return result;
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!deleteTarget) return;
    const result = await deleteUser(deleteTarget.id);
    setDeleteTarget(null);
    if (result.ok) toast.success("Perfil eliminado");
    else toast.error(result.error);
  };

  const handleSubmit = async (
    input: CreateUserInput,
  ): Promise<ActionResult> => {
    const isEdit = modalState?.mode === "edit";
    const result = isEdit
      ? await updateUser(modalState.user.id, input)
      : await createUser(input);
    if (result.ok) {
      setModalState(null);
      toast.success(isEdit ? "Perfil actualizado" : "Perfil creado");
    }
    return result;
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Git Config Manager
          </p>
          <h1 className="text-2xl font-bold tracking-tight">Perfiles de Git</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {gitStatus
              ? `Identidad activa en el sistema: ${gitStatus.name ?? "sin definir"} <${gitStatus.email ?? "sin definir"}>`
              : "Gestiona tus identidades de Git y cambia entre ellas con un clic."}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => setModalState({ mode: "create" })}
        >
          Nuevo perfil
        </Button>
      </header>

      {error && <p className="mb-4 text-xs text-destructive">{error}</p>}

      <UserList
        users={users}
        activeUserId={activeUserId}
        onActivate={handleActivate}
        onEdit={(user) => setModalState({ mode: "edit", user })}
        onDelete={(id) =>
          setDeleteTarget(users.find((u) => u.id === id) ?? null)
        }
      />
      {loading && (
        <div className="w-full flex justify-center py-4">
          <Loader2 className="animate-spin" />
        </div>
      )}

      <Dialog
        open={modalState !== null}
        onOpenChange={(open) => !open && setModalState(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {modalState?.mode === "edit" ? "Editar perfil" : "Nuevo perfil"}
            </DialogTitle>
          </DialogHeader>
          {modalState && (
            <CreateUserForm
              key={modalState.mode === "edit" ? modalState.user.id : "create"}
              initialValues={
                modalState.mode === "edit" ? modalState.user : undefined
              }
              existingUsers={users}
              onSubmit={handleSubmit}
              onCancel={() => setModalState(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar perfil</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            ¿Eliminar{" "}
            <strong className="text-foreground">{deleteTarget?.name}</strong>?
            Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
