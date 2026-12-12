import type { DashboardPost, PostStatus } from "./post";

interface DeliverableProgress {
  target: number;
  planned: number;
  published: number;
}

export interface Dashboard {
  client: string;
  month: string;
  today: string;

  summary: {
    total: number;
    pending: number;
    published: number;
    overdue: number;
    dueSoon: number;
    onTrack: number;
    readyToPublish: number;
    awaitingClient: number;
  };

  progress: {
    target: number;
    published: number;
    percentage: number;
    reels: DeliverableProgress;
    statics: DeliverableProgress;
  };

  pipeline: {
    status: PostStatus;
    count: number;
  }[];

  actionItems: DashboardPost[];
  readyToPublish: DashboardPost[];
}
