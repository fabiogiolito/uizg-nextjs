"use client";

import { useState, type ReactNode } from "react";
import { cx } from "./cx";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { Dropdown } from "./Dropdown";
import { Icon } from "./Icon";
import { ListItem, ListSection } from "./List";
import { TextPair } from "./TextPair";

export type Workspace = {
  id: string;
  name: string;
  /** Logo URL; initials are shown without one. */
  avatar?: string;
  /** Second line in the menu, e.g. the plan or member count. */
  description?: string;
};

export type AccountSwitcherProps = {
  workspaces: Workspace[];
  /** Id of the current workspace (controlled). */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string, workspace: Workspace) => void;
  /** The signed-in person, shown at the top of the menu. */
  account?: { name: string; email: string; avatar?: string };
  /** Each handler adds its item to the menu. */
  onCreate?: () => void;
  onSettings?: () => void;
  onSignOut?: () => void;
  /** Extra ListItems, shown between the workspaces and Sign out. */
  children?: ReactNode;
  /** Where the menu opens: below the trigger (SideNav header) or above it (SideNav footer). */
  side?: "bottom" | "top";
  /** default: raised button, like a select. ghost: no frame, for nav headers and footers. */
  variant?: "default" | "ghost";
  className?: string;
};

/**
 * Switches between workspaces (teams, orgs, projects). The trigger shows the current workspace's
 * logo and name and shrinks to the logo in a collapsed SideNav rail. The menu lists the workspaces
 * as radio items with a check on the current one, the signed-in account, and account actions.
 */
export function AccountSwitcher({ workspaces, value, defaultValue, onChange, account, onCreate, onSettings, onSignOut, children, side = "bottom", variant = "default", className }: AccountSwitcherProps) {
  const [internal, setInternal] = useState(defaultValue ?? workspaces[0]?.id);
  const currentId = value ?? internal;
  const current = workspaces.find((w) => w.id === currentId) ?? workspaces[0];
  const select = (w: Workspace) => {
    setInternal(w.id);
    onChange?.(w.id, w);
  };
  const actions = !!(onCreate || onSettings || children);

  return (
    <Dropdown
      side={side}
      className={cx("account-switcher", className)}
      menuClassName="account-switcher__menu"
      trigger={(t) => (
        <Button
          {...t}
          variant={variant}
          block
          leading={current && <Avatar name={current.name} src={current.avatar} size="xs" shape="square" />}
          trailingIcon="chevronsUpDown"
          className="account-switcher__trigger"
          // The avatar repeats the name, so the trigger gets one clear name instead.
          aria-label={current ? `${current.name}, switch workspace` : "Switch workspace"}
          title={current?.name}
        >
          {current?.name}
        </Button>
      )}
    >
      {account && (
        <ListSection title="Signed in as">
          <div className="account-switcher__account">
            <Avatar name={account.name} src={account.avatar} size="sm" />
            <TextPair title={account.name} description={account.email} size="sm" />
          </div>
        </ListSection>
      )}
      <ListSection title="Workspaces">
        {workspaces.map((w) => (
          <ListItem
            key={w.id}
            role="menuitemradio"
            aria-checked={w.id === current?.id}
            leading={<Avatar name={w.name} src={w.avatar} size="xs" shape="square" />}
            label={w.name}
            description={w.description}
            trailing={w.id === current?.id ? <Icon name="check" className="account-switcher__check" /> : undefined}
            onClick={() => select(w)}
          />
        ))}
      </ListSection>
      {actions && (
        <ListSection>
          {onCreate && <ListItem icon="plus" label="Create workspace" onClick={onCreate} />}
          {onSettings && <ListItem icon="settings" label="Settings" onClick={onSettings} />}
          {children}
        </ListSection>
      )}
      {onSignOut && (
        <ListSection>
          <ListItem icon="logOut" label="Sign out" danger onClick={onSignOut} />
        </ListSection>
      )}
    </Dropdown>
  );
}
