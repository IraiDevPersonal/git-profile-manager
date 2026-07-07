import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createUserSchema } from "@shared/validation";
import type { CreateUserInput, GitUser } from "@shared/types";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { SshKeySelect } from "./SshKeySelect";
import { SshHostSelect } from "./SshHostSelect";

const EMPTY_FORM: CreateUserInput = {
  name: "",
  email: "",
  sshKeyPath: "",
  sshHostName: "github.com",
  sshHostAlias: "",
};

interface CreateUserFormProps {
  initialValues?: GitUser;
  existingUsers: GitUser[];
  onSubmit: (
    input: CreateUserInput,
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  onCancel: () => void;
}

/** Handles both create and edit — the shape of the form never changes, only what happens on submit. */
export function CreateUserForm({
  initialValues,
  existingUsers,
  onSubmit,
  onCancel,
}: CreateUserFormProps): JSX.Element {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: initialValues ?? EMPTY_FORM,
  });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const usedKeyPaths = new Map(
    existingUsers
      .filter((u) => u.id !== initialValues?.id)
      .map((u) => [u.sshKeyPath, u.name]),
  );

  const onValid = async (values: CreateUserInput): Promise<void> => {
    setSubmitError(null);
    const result = await onSubmit(values);
    if (!result.ok) setSubmitError(result.error);
  };

  return (
    <form onSubmit={handleSubmit(onValid)}>
      <div className="mb-3 flex flex-col gap-1.5">
        <Label htmlFor="profile-name">Nombre de usuario</Label>
        <Input id="profile-name" {...register("name")} />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>
      <div className="mb-3 flex flex-col gap-1.5">
        <Label htmlFor="profile-email">Correo electrónico de usuario</Label>
        <Input id="profile-email" type="email" {...register("email")} />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>
      <Controller
        name="sshKeyPath"
        control={control}
        render={({ field }) => (
          <SshKeySelect
            value={field.value}
            onChange={field.onChange}
            usedBy={usedKeyPaths}
          />
        )}
      />
      {errors.sshKeyPath && (
        <p className="-mt-2 mb-3 text-xs text-destructive">
          {errors.sshKeyPath.message}
        </p>
      )}
      <Controller
        name="sshHostName"
        control={control}
        render={({ field }) => (
          <SshHostSelect value={field.value} onChange={field.onChange} />
        )}
      />
      {errors.sshHostName && (
        <p className="-mt-2 mb-3 text-xs text-destructive">
          {errors.sshHostName.message}
        </p>
      )}
      <div className="mb-3 flex flex-col gap-1.5">
        <Label htmlFor="profile-alias">Alias del host SSH</Label>
        <Input
          id="profile-alias"
          placeholder="github.com-work"
          {...register("sshHostAlias")}
        />
        {errors.sshHostAlias && (
          <p className="text-xs text-destructive">
            {errors.sshHostAlias.message}
          </p>
        )}
      </div>
      {submitError && <p className="text-xs text-destructive">{submitError}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
