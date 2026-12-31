import { adminAuthHeaders, clearAdminToken, getAdminToken } from "./admin-auth";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...adminAuthHeaders(),
      ...(init?.headers || {}),
    },
  });

  if (res.status === 401) {
    clearAdminToken();
    throw new Error("UNAUTHORIZED");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || res.statusText || "Request failed");
  }
  return data as T;
}

export type AdminCoupon = {
  _id?: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  eventSlugs: string[];
  usageLimit: number;
  usageCount: number;
  expiresAt?: string | null;
  active: boolean;
};
export async function fetchAdminCoupons() {
  return adminFetch<AdminCoupon[]>("/api/admin/coupons");
}
export type CouponRedemption = {
  _id: string;
  name: string;
  event: { title: string };
  payment: { paidAt?: string };
};
export function fetchCouponRedemptions(id: string) {
  return adminFetch<CouponRedemption[]>(`/api/admin/coupons/${id}/redemptions`);
}
export async function createAdminCoupon(coupon: AdminCoupon) {
  return adminFetch<AdminCoupon>("/api/admin/coupons", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(coupon),
  });
}
export async function updateAdminCoupon(id: string, coupon: Partial<AdminCoupon>) {
  return adminFetch<AdminCoupon>(`/api/admin/coupons/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(coupon),
  });
}
export async function deleteAdminCoupon(id: string) {
  return adminFetch<{ ok: boolean }>(`/api/admin/coupons/${id}`, { method: "DELETE" });
}

export async function adminLogin(email: string, password: string) {
  const res = await fetch(`${API_BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Login failed");
  return data as {
    token: string;
    admin: AdminSessionUser;
  };
}

export async function orgLogin(email: string, password: string) {
  const res = await fetch(`${API_BASE}/api/admin/auth/org-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Login failed");
  return data as {
    token: string;
    admin: AdminSessionUser;
  };
}

export async function submitOrgApplication(payload: {
  organizationName: string;
  email: string;
  contactName?: string;
  phone?: string;
  website?: string;
  message?: string;
}) {
  const res = await fetch(`${API_BASE}/api/org-applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not submit application");
  return data as { ok: boolean; id: string; message?: string };
}

export async function fetchOrgApplications(status?: string) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return adminFetch<{ items: OrgApplicationItem[]; total: number }>(
    `/api/admin/org-applications${qs}`,
  );
}

export async function approveOrgApplication(id: string) {
  return adminFetch<{
    ok: boolean;
    credentials: {
      email: string;
      temporaryPassword: string;
      loginPath: string;
    };
  }>(`/api/admin/org-applications/${id}/approve`, { method: "POST" });
}

export async function rejectOrgApplication(id: string, reason?: string) {
  return adminFetch<{ ok: boolean }>(`/api/admin/org-applications/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({ reason: reason || "" }),
  });
}

export type OrgApplicationItem = {
  _id: string;
  organizationName: string;
  contactName: string;
  email: string;
  phone?: string;
  website?: string;
  message?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  rejectionReason?: string;
};

export async function adminMe() {
  if (!getAdminToken()) throw new Error("UNAUTHORIZED");
  return adminFetch<{ admin: AdminSessionUser }>("/api/admin/auth/me");
}

export async function fetchAdminRsvps(params?: {
  eventSlug?: string;
  q?: string;
  organizationId?: string;
}) {
  const search = new URLSearchParams();
  if (params?.eventSlug) search.set("eventSlug", params.eventSlug);
  if (params?.q) search.set("q", params.q);
  if (params?.organizationId) search.set("organizationId", params.organizationId);
  const qs = search.toString();
  return adminFetch<{
    items: AdminRsvp[];
    events: { slug: string; title: string; count: number }[];
    total: number;
  }>(`/api/admin/rsvps${qs ? `?${qs}` : ""}`);
}

export async function fetchAdminContacts(q?: string) {
  const qs = q ? `?q=${encodeURIComponent(q)}` : "";
  return adminFetch<{ items: AdminContact[]; total: number }>(`/api/admin/contacts${qs}`);
}

export async function fetchAdminOrganizations() {
  return adminFetch<{ items: AdminOrganization[] }>("/api/admin/events/organizations");
}

export async function fetchAdminEvents(organizationId?: string) {
  const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
  return adminFetch<{ items: AdminEvent[]; total: number }>(`/api/admin/events${qs}`);
}

export async function uploadAdminPaymentQr(file: File) {
  const body = new FormData();
  body.append("qr", file);
  return adminFetch<{ key: string }>("/api/admin/events/payment-qr-upload", {
    method: "POST",
    body,
  });
}

export async function uploadAdminEventCover(file: File) {
  const body = new FormData();
  body.append("image", file);
  return adminFetch<{ key: string }>("/api/admin/events/cover-image-upload", {
    method: "POST",
    body,
  });
}

export async function createAdminEvent(payload: Partial<AdminEvent>) {
  return adminFetch<{ item: AdminEvent }>("/api/admin/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminEvent(id: string, payload: Partial<AdminEvent>) {
  return adminFetch<{ item: AdminEvent }>(`/api/admin/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function updateAdminEventStatus(id: string, status: AdminEvent["status"]) {
  return adminFetch<{ item: AdminEvent }>(`/api/admin/events/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function deleteAdminEvent(id: string) {
  return adminFetch<{ ok: boolean }>(`/api/admin/events/${id}`, {
    method: "DELETE",
  });
}

export async function deleteAdminRsvp(id: string) {
  return adminFetch<{ ok: boolean }>(`/api/admin/rsvps/${id}`, {
    method: "DELETE",
  });
}

export async function updateAdminRsvpPaymentStatus(
  id: string,
  status: "paid" | "unpaid" | "failed" | "pending_review",
) {
  return adminFetch<{ item: AdminRsvp }>(`/api/admin/rsvps/${id}/payment-status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function sendReminderEmails(payload: {
  subject: string;
  body: string;
  rsvpIds: string[];
  eventSlug?: string;
  attachments?: {
    filename: string;
    contentType: string;
    content: string;
  }[];
}) {
  return adminFetch<{
    ok: boolean;
    successCount: number;
    failureCount: number;
    results: ReminderSendResult[];
  }>("/api/admin/emails/reminder", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type AdminSessionUser = {
  id: string;
  email: string;
  name: string;
  role: "platform_admin" | "org_admin";
  organizationId?: string | null;
  organization?: AdminOrganization | null;
};

export type AdminOrganization = {
  id: string;
  name: string;
  slug: string;
  type?: string;
};

export type AdminPaymentMethod = {
  type: "razorpay" | "upi_qr" | "upi_id" | "payment_link" | "qiyu" | "other";
  enabled?: boolean;
  label?: string;
  upiId?: string;
  paymentNumber?: string;
  paymentLink?: string;
  qrImageUrl?: string;
  razorpayKeyId?: string;
  qiyuMerchantId?: string;
  qiyuApiKey?: string;
  instructions?: string;
};

export type AdminPaymentConfig = {
  enabled?: boolean;
  amountInr?: number;
  currency?: string;
  methods?: AdminPaymentMethod[];
  tickets?: Array<{ id: string; label: string; amountInr: number; memberCount: number }>;
};

export type ReminderSendResult = {
  email: string;
  name?: string;
  rsvpId?: string;
  status: "sent" | "failed" | string;
  error?: string;
};

export async function fetchEmailHistory() {
  return adminFetch<{ items: EmailHistoryItem[] }>("/api/admin/emails/history");
}

export type AdminHackathonInvitation = {
  _id: string;
  email: string;
  inviteeName?: string;
  status: "pending" | "accepted" | "revoked" | "expired";
  expiresAt: string;
  createdAt: string;
  acceptedAt?: string | null;
  revokedAt?: string | null;
  lastSentAt: string;
  deliveryStatus: "sent" | "failed";
  resendCount: number;
  acceptedBy?: { name: string; email: string } | null;
};

export type AdminHackathonJuryMember = {
  id: string;
  userId: string;
  name: string;
  email: string;
  status: "active" | "revoked";
  accountStatus: "active" | "disabled";
  joinedAt: string;
  statementsClaimed?: number;
  teamsAssigned?: number;
  teamsEvaluated: number;
  teamsPending: number;
  completionPercent: number;
};

function adminHackathonPath(hackathonId: string) {
  return `/api/admin/hackathons/${encodeURIComponent(hackathonId)}`;
}

export function fetchAdminHackathonInvitations(hackathonId: string) {
  return adminFetch<{ items: AdminHackathonInvitation[]; total: number }>(
    `${adminHackathonPath(hackathonId)}/jury-invitations`,
  );
}

export function createAdminHackathonInvitation(
  hackathonId: string,
  payload: { email: string; name?: string },
) {
  return adminFetch<{
    invitation: Pick<
      AdminHackathonInvitation,
      "email" | "status" | "expiresAt" | "lastSentAt" | "deliveryStatus"
    > & { id: string; sentAt: string };
    emailSent: boolean;
  }>(`${adminHackathonPath(hackathonId)}/jury-invitations`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function resendAdminHackathonInvitation(hackathonId: string, invitationId: string) {
  return adminFetch<{ emailSent: boolean }>(
    `${adminHackathonPath(hackathonId)}/jury-invitations/${encodeURIComponent(invitationId)}/resend`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export function revokeAdminHackathonInvitation(hackathonId: string, invitationId: string) {
  return adminFetch<{ ok: boolean; status: string }>(
    `${adminHackathonPath(hackathonId)}/jury-invitations/${encodeURIComponent(invitationId)}/revoke`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export function deleteAdminHackathonInvitation(hackathonId: string, invitationId: string) {
  return adminFetch<{ ok: boolean }>(
    `${adminHackathonPath(hackathonId)}/jury-invitations/${encodeURIComponent(invitationId)}`,
    { method: "DELETE" },
  );
}

export function deleteAdminHackathonJuryMemberRecord(hackathonId: string, membershipId: string) {
  return adminFetch<{ ok: boolean }>(
    `${adminHackathonPath(hackathonId)}/jury-members/${encodeURIComponent(membershipId)}/permanent`,
    { method: "DELETE" },
  );
}

export function fetchAdminHackathonJuryMembers(hackathonId: string) {
  return adminFetch<{ items: AdminHackathonJuryMember[]; total: number; teamCount: number }>(
    `${adminHackathonPath(hackathonId)}/jury-members`,
  );
}

export function revokeAdminHackathonJuryMember(hackathonId: string, membershipId: string) {
  return adminFetch<{ ok: boolean; accountDisabled?: boolean }>(
    `${adminHackathonPath(hackathonId)}/jury-members/${encodeURIComponent(membershipId)}`,
    { method: "DELETE" },
  );
}

export type AdminHackathonLeaderboardEntry = {
  teamId: string;
  teamName: string;
  leadName: string;
  problemStatementId: string;
  problemStatementTitle: string;
  domainId: string;
  submittedEvaluations: number;
  totalJuryMembers: number;
  /** The Jury member who claimed the team's problem statement; empty when unclaimed. */
  juryName?: string;
  averageScore: number | null;
  /** Average of the scores submitted so far, before the required count is reached. */
  provisionalScore?: number | null;
  highestScore: number | null;
  lowestScore: number | null;
  /** Latest round the team has been selected for. */
  teamRound?: number;
  /** True when the team was selected for the round after the one shown. */
  advanced?: boolean;
  /** Set once the round's cutoff has been applied. */
  qualification?: "pending" | "qualified" | "disqualified" | null;
  roundScores?: { round: number; submittedEvaluations: number; averageScore: number | null }[];
  rank: number | null;
};

export type AdminHackathonRoundResult = {
  round: number;
  cutoff: number;
  qualifiedCount: number;
  disqualifiedCount: number;
  decidedAt: string | null;
  publishedAt: string | null;
};

export type AdminHackathonLeaderboard = {
  round?: number;
  maxRound?: number;
  result?: AdminHackathonRoundResult | null;
  /** True when every assigned Jury member has submitted a score for every team in the round. */
  scoringComplete?: boolean;
  requiredEvaluations: number;
  totalJuryMembers: number;
  teamCount: number;
  rankedCount: number;
  items: AdminHackathonLeaderboardEntry[];
};

export function fetchAdminHackathonLeaderboard(hackathonId: string, round = 1) {
  return adminFetch<AdminHackathonLeaderboard>(
    `${adminHackathonPath(hackathonId)}/leaderboard?round=${round}`,
  );
}

export type AdminHackathonCertificateItem = {
  participantId: string;
  participantName: string;
  email: string;
  teamId: string;
  teamName: string;
  status: "pending" | "generated" | "failed";
  generatedAt: string | null;
  certificate: { participantId: string } | null;
};

export type AdminHackathonCertificates = {
  totalEligible: number;
  generated: number;
  pending: number;
  failed: number;
  generationRunning: boolean;
  items: AdminHackathonCertificateItem[];
};

export function fetchAdminHackathonCertificates(hackathonId: string) {
  return adminFetch<AdminHackathonCertificates>(`${adminHackathonPath(hackathonId)}/certificates`);
}

export function generateAdminHackathonCertificates(hackathonId: string, retryFailed = false) {
  return adminFetch<{ ok: boolean; queued: number; generationRunning: boolean }>(
    `${adminHackathonPath(hackathonId)}/certificates/generate`,
    { method: "POST", body: JSON.stringify({ retryFailed }) },
  );
}

export function getAdminHackathonCertificateUrl(
  hackathonId: string,
  participantId: string,
  download = false,
) {
  return adminFetch<{ url: string; expiresIn: number }>(
    `${adminHackathonPath(hackathonId)}/certificates/${encodeURIComponent(participantId)}/download${download ? "?download=1" : ""}`,
  );
}

export type AdminHackathonRound2CertificateItem = {
  participantId: string;
  participantName: string;
  email: string;
  teamId: string;
  teamName: string;
  status: "pending" | "generating" | "generated" | "failed";
  generatedAt: string | null;
};

export type AdminHackathonRound2Certificates = {
  totalDisqualified: number;
  generated: number;
  pending: number;
  failed: number;
  items: AdminHackathonRound2CertificateItem[];
};

export function fetchAdminHackathonRound2Certificates(hackathonId: string) {
  return adminFetch<AdminHackathonRound2Certificates>(
    `${adminHackathonPath(hackathonId)}/round-2-certificates`,
  );
}

export function getAdminHackathonRound2CertificateUrl(
  hackathonId: string,
  participantId: string,
  download = false,
) {
  return adminFetch<{ url: string; expiresIn: number }>(
    `${adminHackathonPath(hackathonId)}/round-2-certificates/${encodeURIComponent(participantId)}/download${download ? "?download=1" : ""}`,
  );
}

export type AdminHackathonWinnerCertificateItem = {
  teamId: string;
  teamName: string;
  domainName: string;
  rank: number | null;
  status: "pending" | "generating" | "generated" | "failed";
  generatedAt: string | null;
  emails: string[];
};

export type AdminHackathonWinnerCertificates = {
  total: number;
  generated: number;
  pending: number;
  failed: number;
  items: AdminHackathonWinnerCertificateItem[];
};

export function fetchAdminHackathonWinnerCertificates(hackathonId: string) {
  return adminFetch<AdminHackathonWinnerCertificates>(
    `${adminHackathonPath(hackathonId)}/winner-certificates`,
  );
}

export function getAdminHackathonWinnerCertificateUrl(
  hackathonId: string,
  teamId: string,
  download = false,
) {
  return adminFetch<{ url: string; expiresIn: number }>(
    `${adminHackathonPath(hackathonId)}/winner-certificates/${encodeURIComponent(teamId)}/download${download ? "?download=1" : ""}`,
  );
}

export function applyAdminHackathonRoundCutoff(hackathonId: string, round: number, cutoff: number) {
  return adminFetch<{ result: AdminHackathonRoundResult }>(
    `${adminHackathonPath(hackathonId)}/rounds/${round}/cutoff`,
    { method: "POST", body: JSON.stringify({ cutoff }) },
  );
}

export function evaluateAdminHackathonRound(hackathonId: string, round: number) {
  return adminFetch<{
    evaluated: number;
    qualifiedCount: number;
    disqualifiedCount: number;
    result: AdminHackathonRoundResult;
  }>(`${adminHackathonPath(hackathonId)}/rounds/${round}/evaluate`, {
    method: "POST",
  });
}

export function evaluateAdminHackathonTeam(hackathonId: string, round: number, teamId: string) {
  return adminFetch<{
    qualification: "qualified" | "disqualified";
    result: AdminHackathonRoundResult;
  }>(`${adminHackathonPath(hackathonId)}/rounds/${round}/teams/${teamId}/evaluate`, {
    method: "POST",
  });
}

export function clearAdminHackathonRoundCutoff(hackathonId: string, round: number) {
  return adminFetch<{ ok: boolean }>(`${adminHackathonPath(hackathonId)}/rounds/${round}/cutoff`, {
    method: "DELETE",
  });
}

export function publishAdminHackathonRoundResults(
  hackathonId: string,
  round: number,
  published: boolean,
) {
  return adminFetch<{ result: AdminHackathonRoundResult }>(
    `${adminHackathonPath(hackathonId)}/rounds/${round}/publish`,
    { method: "POST", body: JSON.stringify({ published }) },
  );
}

export type AdminHackathonEvaluation = {
  _id: string;
  status: "draft" | "submitted" | "pending";
  scoringMode?: "rubric" | "direct";
  totalScore: number;
  directScore?: number | null;
  comments: string;
  criteriaScores: { criterionId: string; score: number }[];
  submittedAt: string | null;
  juryMemberId: { name: string; email: string };
  teamId: {
    _id: string;
    team_name: string;
    lead_name: string;
    problem_statement_id: string | null;
    round?: number;
  };
};

export function fetchAdminHackathonEvaluations(hackathonId: string, round = 1) {
  return adminFetch<{
    round?: number;
    maxRound?: number;
    result?: AdminHackathonRoundResult | null;
    items: AdminHackathonEvaluation[];
    total: number;
    teamCount: number;
    assignedJuryCount: number;
    submittedCount: number;
    pendingCount: number;
    rubric: { id: string; name: string; maxMarks: number; order: number }[];
  }>(`${adminHackathonPath(hackathonId)}/evaluations?round=${round}`);
}

export function reopenAdminHackathonEvaluation(hackathonId: string, evaluationId: string) {
  return adminFetch<{ evaluation: AdminHackathonEvaluation }>(
    `${adminHackathonPath(hackathonId)}/evaluations/${encodeURIComponent(evaluationId)}/reopen`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export function updateAdminHackathonEvaluation(
  hackathonId: string,
  evaluationId: string,
  payload: {
    teamId?: string;
    juryMemberId?: string;
    round?: number;
    criteriaScores: { criterionId: string; score: number }[];
    comments?: string;
    status?: "submitted" | "draft";
  },
) {
  return adminFetch<{ evaluation: AdminHackathonEvaluation }>(
    `${adminHackathonPath(hackathonId)}/evaluations/${encodeURIComponent(evaluationId)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
}

export function releaseAdminHackathonProblemStatement(hackathonId: string, statementId: string) {
  return adminFetch<{ ok: boolean; id: string }>(
    `${adminHackathonPath(hackathonId)}/problem-statements/${encodeURIComponent(statementId)}/release`,
    { method: "POST", body: JSON.stringify({}) },
  );
}

export function setAdminHackathonJuryClaimLimit(hackathonId: string, limit: number) {
  return adminFetch<{ claimLimit: number }>(`${adminHackathonPath(hackathonId)}/jury-claim-limit`, {
    method: "PATCH",
    body: JSON.stringify({ limit }),
  });
}

export function reviewAdminHackathonProblemStatement(
  hackathonId: string,
  statementId: string,
  payload: { action: "approve" | "reject"; reason?: string },
) {
  return adminFetch<{
    statement: {
      id: string;
      status: "active" | "rejected";
      reviewedAt: string;
      rejectionReason: string;
      createdBy: { name: string } | null;
    };
  }>(
    `${adminHackathonPath(hackathonId)}/problem-statements/${encodeURIComponent(statementId)}/approval`,
    { method: "PATCH", body: JSON.stringify(payload) },
  );
}

export type AdminRsvp = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  countryCode?: string;
  linkedin: string;
  role: string;
  company: string;
  startupStage: string;
  gtmChallenges?: string[];
  leaveWith?: string[];
  industry: string;
  lookingFor?: string[];
  offerCommunity?: string[];
  wantToMeet?: string[];
  canHelpWith?: string;
  biggestChallenge?: string;
  joinWhatsapp?: boolean;
  subscribeUpdates?: boolean;
  questions?: string;
  heardAboutEvent: string;
  heardAboutEventOther: string;
  guests?: Array<{
    name: string;
    phone: string;
    email: string;
  }>;
  createdAt: string;
  payment?: {
    status?: string;
    amountInr?: number;
    amountPaise?: number;
    currency?: string;
    method?: string;
    provider?: string;
    proofUrl?: string;
    note?: string;
    ticketId?: string;
    ticketLabel?: string;
    memberCount?: number;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    paidAt?: string;
  };
  event: {
    slug: string;
    title: string;
    dateISO: string;
    dateLabel: string;
    time: string;
    venue: string;
    city: string;
    format: string;
  };
  emailStats?: {
    sentCount: number;
    failedCount: number;
    lastStatus?: string;
    lastSentAt?: string | null;
  };
};

export type AdminContact = {
  _id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

export type AdminSpeaker = {
  name: string;
  role: string;
  org?: string;
  badge?: string;
  bio?: string;
  linkedin?: string;
  website?: string;
  photo?: string;
  photoPosition?: string;
  photoPaddingBottom?: string;
};

export type AdminHost = {
  name: string;
  role?: string;
  startup?: string;
  linkedin?: string;
  photo?: string;
};

export type AdminGuestFounder = {
  name?: string;
  bio?: string;
  photo?: string;
};

export type AdminEvent = {
  _id?: string;
  category?: "general" | "jam";
  ticketLink?: string;
  coverImage?: string;
  slug: string;
  title: string;
  dateISO: string;
  dateLabel: string;
  dateConfirmed?: boolean;
  time: string;
  venue: string;
  space?: string;
  area?: string;
  address?: string;
  mapsUrl?: string;
  mapsEmbedUrl?: string;
  city: string;
  seats?: number;
  format: "Offline" | "Online" | "Hybrid";
  status: "open" | "coming-soon" | "completed";
  blurb: string;
  speakers?: AdminSpeaker[];
  hosts?: AdminHost[];
  guestFounder?: AdminGuestFounder;
  published?: boolean;
  sortOrder?: number;
  organizationId?: string;
  organization?: AdminOrganization | null;
  payment?: AdminPaymentConfig;
};

export type EmailHistoryItem = {
  _id: string;
  subject: string;
  recipientCount: number;
  successCount: number;
  failureCount: number;
  eventSlug?: string;
  createdAt: string;
  sentBy?: string;
};

export type AdminAnalyticsSummary = {
  days: number;
  since: string;
  visitors: {
    pageviews: number;
    uniqueSessions: number;
  };
  funnel: Array<{
    name: string;
    label: string;
    count: number;
    sessions: number;
  }>;
  topPaths: Array<{ path: string; views: number }>;
  topEvents: Array<{ slug: string; views: number }>;
};

export async function fetchAdminAnalytics(days = 7, eventSlug?: string) {
  const params = new URLSearchParams({ days: String(days) });
  if (eventSlug) params.set("eventSlug", eventSlug);
  return adminFetch<AdminAnalyticsSummary>(`/api/admin/analytics/summary?${params.toString()}`);
}
