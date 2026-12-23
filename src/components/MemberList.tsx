"use client";

import { useRef, useState, type FormEvent } from "react";
import { cx } from "./cx";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Dropdown } from "./Dropdown";
import { Field } from "./Input";
import { ListItem } from "./List";
import { Modal } from "./Modal";
import { Select, type SelectOption } from "./Select";
import { Text } from "./Text";
import { TextPair } from "./TextPair";
import { TokenInput, type TokenItem } from "./TokenInput";

export type Member = {
  id: string;
  /** Leave out for pending invites that have no name yet; the email is shown instead. */
  name?: string;
  email: string;
  avatar?: string;
  role: string;
  /** An invite that has not been accepted yet. Listed under Pending invites. */
  pending?: boolean;
};

export type MemberListProps = {
  members: Member[];
  /** Roles for the per-member select and the invite form. */
  roles: SelectOption[];
  /** The signed-in member: marked "You", and cannot be removed or change their own role. */
  currentUserId?: string;
  /** Adds the role select per member. Without it the role is plain text. */
  onRoleChange?: (id: string, role: string) => void;
  /** Adds "Remove" to each member's menu, behind a confirmation. */
  onRemove?: (id: string) => void;
  /** Adds Resend to pending invites. */
  onResend?: (id: string) => void;
  /** Adds Revoke to pending invites. */
  onRevoke?: (id: string) => void;
  /** Adds the invite form above the list. */
  onInvite?: (emails: string[], role: string) => void;
  /** Role preselected in the invite form. Defaults to the last role. */
  defaultInviteRole?: string;
  /** Name of the team or workspace, used in the confirmation. */
  teamName?: string;
  className?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Team members with their role, pending invites with resend and revoke, and an invite form that
 * collects several emails as tokens. Removing a member asks for confirmation first.
 */
export function MemberList({ members, roles, currentUserId, onRoleChange, onRemove, onResend, onRevoke, onInvite, defaultInviteRole, teamName = "the workspace", className }: MemberListProps) {
  const [emails, setEmails] = useState<TokenItem[]>([]);
  const [inviteRole, setInviteRole] = useState(defaultInviteRole ?? roles[roles.length - 1]?.value ?? "");
  const [removing, setRemoving] = useState<Member | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const active = members.filter((m) => !m.pending);
  const pending = members.filter((m) => m.pending);
  const invalid = emails.filter((e) => !EMAIL.test(e.value));
  const taken = emails.filter((e) => members.some((m) => m.email.toLowerCase() === e.value));
  const problem = invalid.length ? `Not a valid email: ${invalid.map((x) => x.value).join(", ")}` : taken.length ? `Already a member or invited: ${taken.map((x) => x.value).join(", ")}` : undefined;
  const roleLabel = (value: string) => roles.find((r) => r.value === value)?.label ?? value;

  const invite = (e: FormEvent) => {
    e.preventDefault();
    if (!emails.length || problem) return;
    onInvite?.(emails.map((x) => x.value), inviteRole);
    setEmails([]);
  };

  return (
    <div className={cx("member-list", className)}>
      {onInvite && (
        <form className="member-list__invite" onSubmit={invite}>
          <Field label="Invite by email" error={!!problem} hint={problem ?? "Press Enter after each address."}>
            <div className="member-list__invite-row">
              <TokenInput
                allowCreate
                value={emails}
                onChange={setEmails}
                // Lowercased and trimmed so the same address is never added twice.
                onCreate={(q) => ({ value: q.trim().toLowerCase(), label: q.trim().toLowerCase() })}
                createLabel={(q) => `Add ${q}`}
                placeholder={emails.length ? "" : "name@company.com"}
                className="member-list__emails"
              />
              <Select options={roles} value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} aria-label="Role for new members" aria-invalid={false} aria-describedby={undefined} />
              <Button type="submit" variant="fill" color="primary" icon="send" disabled={!emails.length || !!problem}>
                Send invite
              </Button>
            </div>
          </Field>
        </form>
      )}

      <section className="member-list__section">
        <Text as="h3" size="label" tone="subtle" className="member-list__heading">
          Members <span className="member-list__count">{active.length}</span>
        </Text>
        <ul ref={listRef} className="member-list__list">
          {active.map((m) => {
            const you = m.id === currentUserId;
            const name = m.name ?? m.email;
            return (
              <li key={m.id} className="member-list__row">
                <Avatar name={name} src={m.avatar} />
                <TextPair title={<>{name}{you && <Badge variant="flat">You</Badge>}</>} description={m.email} className="member-list__who" />
                {onRoleChange && !you ? (
                  <Select size="sm" look="button" block options={roles} value={m.role} onChange={(e) => onRoleChange(m.id, e.target.value)} aria-label={`Role for ${name}`} className="member-list__role" />
                ) : (
                  <Text as="span" size="sm" tone="muted" className="member-list__role member-list__role--text">{roleLabel(m.role)}</Text>
                )}
                {onRemove && !you && (
                  <Dropdown size="sm" variant="ghost" icon="more" hideChevron triggerLabel={`Actions for ${name}`} align="right">
                    <ListItem icon="userMinus" label={`Remove from ${teamName}`} danger onClick={() => setRemoving(m)} />
                  </Dropdown>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {pending.length > 0 && (
        <section className="member-list__section">
          <Text as="h3" size="label" tone="subtle" className="member-list__heading">
            Pending invites <span className="member-list__count">{pending.length}</span>
          </Text>
          <ul className="member-list__list">
            {pending.map((m) => (
              <li key={m.id} className="member-list__row member-list__row--pending">
                <Avatar name={m.name ?? m.email} src={m.avatar} />
                <TextPair title={m.name ?? m.email} description={m.name ? m.email : <>Invited as {roleLabel(m.role)}</>} className="member-list__who" />
                <Badge variant="flat" color="warning" dot>Pending</Badge>
                {(onResend || onRevoke) && (
                  <span className="member-list__actions">
                    {onResend && <Button size="sm" variant="ghost" icon="refresh" onClick={() => onResend(m.id)} aria-label={`Resend invite to ${m.email}`}>Resend</Button>}
                    {onRevoke && <Button size="sm" variant="ghost" color="danger" onClick={() => onRevoke(m.id)} aria-label={`Revoke invite to ${m.email}`}>Revoke</Button>}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal
        open={!!removing}
        onClose={() => setRemoving(null)}
        size="sm"
        title={`Remove ${removing?.name ?? removing?.email ?? ""}?`}
        description={`They lose access to ${teamName} right away. You can invite them again later.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRemoving(null)}>Cancel</Button>
            <Button
              variant="fill"
              color="danger"
              onClick={() => {
                if (removing) onRemove?.(removing.id);
                setRemoving(null);
                // The dialog hands focus back to the removed row's menu button; move it to a row that is still there.
                requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>("select, button")?.focus());
              }}
            >
              Remove
            </Button>
          </>
        }
      />
    </div>
  );
}
