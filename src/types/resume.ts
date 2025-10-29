export type ResumeRequestStatus = "new" | "sent" | "declined";

export type ResumeRequest = {
  id: string;
  name: string;
  email: string;
  reason: string;
  createdAt: string;
  status: ResumeRequestStatus;
};
