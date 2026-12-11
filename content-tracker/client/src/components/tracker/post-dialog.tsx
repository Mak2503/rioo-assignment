import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/common/native-select";
import { useTeamMembers } from "@/hooks/use-team-members";
import { usePostMutations } from "@/hooks/use-posts";
import { postFormSchema, type PostFormValues } from "@/schemas/post.schema";
import { POST_STATUSES, type Post } from "@/types/post";
import { STATUS_CONFIG } from "@/config/post.config";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: Post | null;
  month: string;
}

function getDefaults(post: Post | null, month: string): PostFormValues {
  return {
    title: post?.title ?? "",
    description: post?.description ?? "",
    type: post?.type ?? "REEL",
    status: post?.status ?? "IDEA",
    ownerId: post?.ownerId ?? "",
    month: post?.month ?? month,
    dueDate: post?.dueDate ?? "",
    goLiveDate: post?.goLiveDate ?? "",
  };
}

export function PostDialog({ open, onOpenChange, post, month }: Props) {
  const members = useTeamMembers();
  const { create, update } = usePostMutations();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: getDefaults(post, month),
  });

  useEffect(() => {
    if (open) {
      reset(getDefaults(post, month));
    }
  }, [open, post, month, reset]);

  const isSaving = create.isPending || update.isPending;

  function onSubmit(values: PostFormValues) {
    const onSuccess = () => onOpenChange(false);

    if (post) {
      update.mutate({ id: post.id, input: values }, { onSuccess });
    } else {
      create.mutate(values, { onSuccess });
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!isSaving) {
          onOpenChange(value);
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{post ? "Edit content" : "Create content"}</DialogTitle>

          <DialogDescription>
            Manage production details and deadlines.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="title">Post title</Label>

            <Input
              id="title"
              placeholder="Enter post title"
              {...register("title")}
            />

            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Content type</Label>

              <NativeSelect id="type" {...register("type")}>
                <option value="REEL">Reel</option>
                <option value="STATIC">Static</option>
              </NativeSelect>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>

              <NativeSelect id="status" {...register("status")}>
                {POST_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_CONFIG[status].label}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ownerId">Assigned owner</Label>

            <NativeSelect
              id="ownerId"
              disabled={members.isPending || members.isError}
              {...register("ownerId")}
            >
              <option value="">
                {members.isPending ? "Loading owners..." : "Select owner"}
              </option>

              {members.data?.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} — {member.role}
                </option>
              ))}
            </NativeSelect>

            {members.isError && (
              <p className="text-xs text-destructive">
                Unable to load team members.
              </p>
            )}

            {errors.ownerId && (
              <p className="text-xs text-destructive">
                {errors.ownerId.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="month">Retainer month</Label>

            <Input id="month" type="month" {...register("month")} />

            {errors.month && (
              <p className="text-xs text-destructive">Select a valid month.</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due date</Label>

              <Input id="dueDate" type="date" {...register("dueDate")} />

              {errors.dueDate && (
                <p className="text-xs text-destructive">
                  {errors.dueDate.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="goLiveDate">Go-live date</Label>

              <Input id="goLiveDate" type="date" {...register("goLiveDate")} />

              {errors.goLiveDate && (
                <p className="text-xs text-destructive">
                  {errors.goLiveDate.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>

            <Textarea
              id="description"
              rows={3}
              placeholder="Additional context or creative brief..."
              {...register("description")}
            />

            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSaving || members.isPending || members.isError}
            >
              {isSaving ? "Saving..." : post ? "Save changes" : "Create post"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
