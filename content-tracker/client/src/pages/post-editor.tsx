import { CalendarDays, FileText } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { DatePicker } from "@/components/common/date-picker";
import { MonthPicker } from "@/components/common/month-picker";
import { OptionSelect } from "@/components/common/option-select";
import { PostBackLink, PostPageState } from "@/components/tracker/post-page-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { POST_STATUS_OPTIONS } from "@/config/post.config";
import { usePost, usePostMutations } from "@/hooks/use-posts";
import { useTeamMembers } from "@/hooks/use-team-members";
import { getCurrentMonth, isMonth } from "@/lib/date";
import { postPath, usePostReturn } from "@/lib/post-navigation";
import { postFormSchema, type PostFormValues } from "@/schemas/post.schema";
import type { Post } from "@/types/post";

const TYPE_OPTIONS = [
  { value: "REEL", label: "Reel" },
  { value: "STATIC", label: "Static" },
] as const;

export default function PostEditorPage() {
  const { postId } = useParams();
  return postId ? <EditPostPage postId={postId} /> : <CreatePostPage />;
}

function CreatePostPage() {
  const [params] = useSearchParams();
  const month = params.get("month");
  return <PostEditor initialMonth={isMonth(month) ? month : getCurrentMonth()} />;
}

function EditPostPage({ postId }: { postId: string }) {
  const { data: post, error, refetch } = usePost(postId);

  if (!post || error) return <PostPageState error={error} onRetry={() => void refetch()} />;

  return <PostEditor key={post.id} post={post} initialMonth={post.month} />;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={`${id}-error`} className="text-sm text-destructive" role="alert">
      {message}
    </p>
  );
}

function PostEditor({ post, initialMonth }: { post?: Post; initialMonth: string }) {
  const navigate = useNavigate();
  const back = usePostReturn(initialMonth);
  const members = useTeamMembers();
  const { create, update } = usePostMutations();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: post?.title ?? "",
      description: post?.description ?? "",
      type: post?.type ?? "REEL",
      status: post?.status ?? "IDEA",
      ownerId: post?.ownerId ?? "",
      month: initialMonth,
      dueDate: post?.dueDate ?? "",
      goLiveDate: post?.goLiveDate ?? "",
    },
  });
  const month = useWatch({ control, name: "month" });
  const isSaving = create.isPending || update.isPending;
  const saveDisabled = isSaving || members.isPending || members.isError;
  const ownerOptions = [
    { value: "", label: "Select an owner" },
    ...(members.data ?? []).map((member) => ({
      value: member.id,
      label: `${member.name} · ${member.role}`,
    })),
  ];

  if (post && !ownerOptions.some((item) => item.value === post.ownerId)) {
    ownerOptions.push({ value: post.ownerId, label: `${post.owner.name} · ${post.owner.role}` });
  }

  function onSubmit(values: PostFormValues) {
    const onSuccess = (savedPost: Post) => {
      navigate(postPath(savedPost.id), { replace: true, state: { from: back.to } });
    };

    if (post) {
      update.mutate({ id: post.id, input: values, previousStatus: post.status }, { onSuccess });
    } else {
      create.mutate(values, { onSuccess });
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PostBackLink {...back} />
      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{post ? "Edit post" : "Create post"}</h1>
            {post && <p className="mt-2 text-lg wrap-break-word text-muted-foreground">{post.title}</p>}
          </div>
          <Button type="submit" className="h-11 px-5" disabled={saveDisabled}>
            {isSaving ? "Saving…" : "Save"}
          </Button>
        </header>

        <Card className="gap-6 p-5 sm:p-7" role="region" aria-labelledby="post-content-heading">
          <h2 id="post-content-heading" className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
            <FileText className="size-5 text-muted-foreground" />
            Post details
          </h2>

          <div className="space-y-2">
            <Label htmlFor="title">Post title</Label>
            <Input
              id="title"
              placeholder="Enter a post title"
              className="h-11 bg-background md:text-base"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "title-error" : undefined}
              {...register("title")}
            />
            <FieldError id="title" message={errors.title?.message} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Content type</Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <OptionSelect
                    id="type"
                    items={TYPE_OPTIONS}
                    value={field.value}
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    onValueChange={(value) => field.onChange(value ?? field.value)}
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <OptionSelect
                    id="status"
                    items={POST_STATUS_OPTIONS}
                    value={field.value}
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    onValueChange={(value) => field.onChange(value ?? field.value)}
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ownerId">Assigned owner</Label>
            <Controller
              name="ownerId"
              control={control}
              render={({ field }) => (
                <OptionSelect
                  id="ownerId"
                  items={ownerOptions}
                  value={field.value || null}
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  onValueChange={(value) => field.onChange(value ?? "")}
                  placeholder={members.isPending ? "Loading owners…" : "Select an owner"}
                  disabled={members.isPending || members.isError}
                  aria-invalid={!!errors.ownerId}
                  aria-describedby={errors.ownerId ? "ownerId-error" : undefined}
                />
              )}
            />
            {members.isError && (
              <div className="flex items-center gap-3" role="alert">
                <p className="text-sm text-destructive">Unable to load team members.</p>
                <Button type="button" variant="outline" size="sm" onClick={() => void members.refetch()}>Try again</Button>
              </div>
            )}
            <FieldError id="ownerId" message={errors.ownerId?.message} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Add context or a creative brief"
              className="bg-background md:text-base"
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? "description-error" : undefined}
              {...register("description")}
            />
            <FieldError id="description" message={errors.description?.message} />
          </div>
        </Card>

        <Card className="gap-6 p-5 sm:p-7" role="region" aria-labelledby="post-schedule-heading">
          <h2 id="post-schedule-heading" className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
            <CalendarDays className="size-5 text-muted-foreground" />
            Schedule
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="month">Retainer month</Label>
              <Controller
                name="month"
                control={control}
                render={({ field }) => (
                  <MonthPicker
                    id="month"
                    label="Retainer month"
                    className="w-full"
                    value={field.value}
                    onChange={field.onChange}
                    ref={field.ref}
                  />
                )}
              />
            </div>
            {([
              ["dueDate", "Due date"],
              ["goLiveDate", "Go-live date"],
            ] as const).map(([name, label]) => (
              <div key={name} className="space-y-2">
                <Label htmlFor={name}>{label}</Label>
                <Controller
                  name={name}
                  control={control}
                  render={({ field, fieldState }) => (
                    <DatePicker
                      id={name}
                      label={label}
                      month={month}
                      value={field.value}
                      onChange={field.onChange}
                      ref={field.ref}
                      invalid={fieldState.invalid}
                    />
                  )}
                />
                <FieldError id={name} message={errors[name]?.message} />
              </div>
            ))}
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Link
            to={post ? postPath(post.id) : back.to}
            state={post ? { from: back.to } : undefined}
            className={buttonVariants({ variant: "outline", className: "h-11 px-4" })}
          >
            Cancel
          </Link>
          <Button type="submit" className="h-11 px-5" disabled={saveDisabled}>
            {isSaving ? "Saving…" : post ? "Save changes" : "Create post"}
          </Button>
        </div>
      </form>
    </div>
  );
}
