import { useState } from "react";
import { PassabilityBadge } from "../components/PassabilityBadge";
import { EmptyState, ErrorNotice, Loading, SectionHeading } from "../components/ui";
import { usePoll } from "../hooks/usePoll";
import { api, errorMessage } from "../lib/api";
import { formatAge, formatClock, formatDate, vehicleLabel } from "../lib/format";
import type { CommunityReport, User } from "../lib/types";

const STATUS_COLOR = {
  passable: "green",
  caution: "amber",
  impassable: "red",
} as const;

const ASSIGNABLE = ["reporter", "researcher", "admin"] as const;

export function AdminPage() {
  const pendingPoll = usePoll(
    () => api.get<CommunityReport[]>("/api/admin/reports/pending"),
    8000,
  );
  const usersPoll = usePoll(() => api.get<User[]>("/api/admin/users"), 15000);

  const [reasons, setReasons] = useState<Record<number, string>>({});
  const [roles, setRoles] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const pending = pendingPoll.data ?? [];
  const users = usersPoll.data ?? [];

  async function review(reportId: number, decision: "approved" | "rejected") {
    setBusy(`review-${reportId}`);
    setError(null);
    setNotice(null);
    try {
      await api.patch<CommunityReport>(`/api/admin/reports/${reportId}/review`, {
        decision,
        moderation_reason: reasons[reportId]?.trim() || null,
      });
      setNotice(
        decision === "approved"
          ? `Report #${reportId} approved and published to the community feed.`
          : `Report #${reportId} rejected.`,
      );
      setReasons((current) => ({ ...current, [reportId]: "" }));
      pendingPoll.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }

  async function updateRole(userId: number) {
    const role = roles[userId];
    if (!role) return;
    setBusy(`role-${userId}`);
    setError(null);
    setNotice(null);
    try {
      await api.patch<User>(`/api/admin/users/${userId}/role`, { role });
      setNotice(`Role updated for user #${userId}.`);
      usersPoll.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="wrap py-8">
      <SectionHeading
        eyebrow="Administrator workspace"
        title="Moderation & role management"
        description="Approve or reject pending test observations, and assign the three account roles. Unapproved reports never appear on public endpoints."
        aside={<span className="chip">{pending.length} pending</span>}
      />

      {error && (
        <div className="mb-5">
          <ErrorNotice message={error} />
        </div>
      )}
      {notice && (
        <p className="mb-5 rounded-[4px] border border-signal-green/35 bg-signal-green/5 px-4 py-3 text-[13px] text-signal-green">
          {notice}
        </p>
      )}

      <section>
        <h2 className="mb-3 font-display text-[19px] font-semibold">Pending reports</h2>
        {pendingPoll.loading && !pendingPoll.data ? (
          <Loading label="Loading moderation queue" />
        ) : pending.length === 0 ? (
          <EmptyState title="Queue is clear">
            No report is waiting for review. New submissions appear here and stay
            invisible to the public map until approved.
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {pending.map((report) => (
              <li key={report.report_id} className="card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip">Report #{report.report_id}</span>
                  <span className="chip">Road {report.road_section_code}</span>
                  <span className="text-[13px] font-medium">
                    {vehicleLabel(report.vehicle_class)}
                  </span>
                  <PassabilityBadge
                    color={STATUS_COLOR[report.passability_status]}
                    label={report.passability_status}
                    size="sm"
                  />
                  <span className="ml-auto font-mono text-[10.5px] text-muted">
                    {formatAge(report.observed_at)} · {formatDate(report.observed_at)}{" "}
                    {formatClock(report.observed_at)} PHT
                  </span>
                </div>
                <p className="mt-2 text-[12.5px] text-muted">
                  Submitted by {report.author_display} against run #{report.run_id}.
                </p>

                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <div className="w-full sm:min-w-[220px] sm:flex-1">
                    <label
                      className="label"
                      htmlFor={`reason-${report.report_id}`}
                    >
                      Moderation note (optional)
                    </label>
                    <input
                      id={`reason-${report.report_id}`}
                      className="field"
                      placeholder="Reason recorded with the decision"
                      value={reasons[report.report_id] ?? ""}
                      onChange={(event) =>
                        setReasons((current) => ({
                          ...current,
                          [report.report_id]: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary flex-1 sm:flex-none"
                    onClick={() => review(report.report_id, "approved")}
                    disabled={busy !== null}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger flex-1 sm:flex-none"
                    onClick={() => review(report.report_id, "rejected")}
                    disabled={busy !== null}
                  >
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-[19px] font-semibold">Accounts &amp; roles</h2>
          <p className="text-[11.5px] text-muted">
            At least one active administrator must remain.
          </p>
        </div>

        {usersPoll.loading && !usersPoll.data ? (
          <Loading label="Loading accounts" />
        ) : (
          <div className="table-shell overflow-x-auto rounded-[5px] border border-line bg-surface">
            <table className="table-base table-stack">
              <caption className="sr-only">Account roles</caption>
              <thead>
                <tr>
                  <th scope="col">Account</th>
                  <th scope="col">Username</th>
                  <th scope="col">Current role</th>
                  <th scope="col">Assign</th>
                  <th scope="col"><span className="sr-only">Action</span></th>
                </tr>
              </thead>
              <tbody>
                {users.map((account) => (
                  <tr key={account.user_id}>
                    <th scope="row" className="text-left font-medium">
                      {account.display_name || `Reporter-${String(account.user_id).padStart(4, "0")}`}
                    </th>
                    <td className="num text-ink-soft" data-label="Username">
                      {account.username}
                    </td>
                    <td data-label="Current role">
                      <span className="chip">{account.role}</span>
                    </td>
                    <td data-label="Assign">
                      <label className="sr-only" htmlFor={`role-${account.user_id}`}>
                        New role for {account.username}
                      </label>
                      <select
                        id={`role-${account.user_id}`}
                        className="field !min-h-[44px] !py-1.5 !text-[16px] sm:!text-[13px]"
                        value={roles[account.user_id] ?? account.role}
                        onChange={(event) =>
                          setRoles((current) => ({
                            ...current,
                            [account.user_id]: event.target.value,
                          }))
                        }
                      >
                        {ASSIGNABLE.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td data-label="">
                      <button
                        type="button"
                        className="btn btn-ghost !min-h-[44px] !px-3 !text-[12px]"
                        onClick={() => updateRole(account.user_id)}
                        disabled={
                          busy !== null ||
                          (roles[account.user_id] ?? account.role) === account.role
                        }
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
