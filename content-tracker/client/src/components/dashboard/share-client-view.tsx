import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, ExternalLink, Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { clientService } from "@/services/client.service";

export function ShareClientView({ month }: { month: string }) {
  const [open, setOpen] = useState(false);
  const linkField = useRef<HTMLInputElement>(null);
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["client-share-link", month],
    queryFn: ({ signal }) => clientService.shareLink(month, signal),
    enabled: open,
    retry: false,
    gcTime: 0,
  });

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Client link copied");
    } catch {
      linkField.current?.focus();
      linkField.current?.select();
      toast.info("Link selected for manual copying");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" className="h-11 gap-2 px-4 text-base" />}>
        <Link2 /> Share client view
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share client view</DialogTitle>
          <DialogDescription>Anyone with this link can view the publication schedule and progress.</DialogDescription>
        </DialogHeader>
        {isPending && <p role="status" className="text-muted-foreground">Loading link…</p>}
        {error && (
          <div className="flex items-center justify-between gap-2" role="alert">
            <p className="text-destructive">Couldn’t load the link.</p>
            <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
          </div>
        )}
        {data && !error && (
          <>
            <Input ref={linkField} type="text" aria-label="Client share link" readOnly value={data.url} onFocus={(event) => event.currentTarget.select()} />
            <DialogFooter>
              <a href={data.url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline" })}>
                <ExternalLink /> Open client view
              </a>
              <Button onClick={() => void copyLink(data.url)}><Copy /> Copy link</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
