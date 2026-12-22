import type { ReactNode } from "react";
import { cx } from "./cx";
import { Icon, type IconType } from "./Icon";
import { TextPair } from "./TextPair";

export type EmptyStateProps = {
  icon?: IconType;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons under the text, usually one primary action. */
  actions?: ReactNode;
  /** sm for panels and table bodies, md for whole pages. */
  size?: "sm" | "md";
  /** Dashed outline around the area. */
  bordered?: boolean;
  className?: string;
};

/** What a screen shows when there is nothing in it yet: an icon, a line of explanation and the action that fills it. */
export function EmptyState({ icon, title, description, actions, size = "md", bordered, className }: EmptyStateProps) {
  return (
    <div className={cx("empty-state", size !== "md" && `empty-state--${size}`, bordered && "empty-state--bordered", className)}>
      {icon && (
        <span className="empty-state__icon">
          <Icon name={icon} />
        </span>
      )}
      <TextPair title={title} description={description} size={size === "sm" ? "md" : "lg"} align="center" />
      {actions && <div className="empty-state__actions">{actions}</div>}
    </div>
  );
}
