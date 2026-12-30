"use client";

import { useId, type ReactNode } from "react";
import { cx } from "./cx";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { Icon } from "./Icon";
import { useLabels } from "./Locale";
import { Text } from "./Text";

export type PlanFeature = string | { label: ReactNode; included?: boolean };

export type PlanCardProps = {
  name: ReactNode;
  description?: ReactNode;
  /** Formatted price: "$12", "Free", "Custom". */
  price: ReactNode;
  /** After the price: "/ month", "per seat / month". */
  period?: ReactNode;
  /** Strings are included features; { label, included: false } shows one the plan lacks. */
  features?: PlanFeature[];
  /** The call to action, usually a block Button. */
  actions?: ReactNode;
  /** The plan to steer people to: primary border and a badge. */
  highlighted?: boolean;
  /** Text of the highlighted badge. */
  highlightLabel?: ReactNode;
  /** The plan the account is on: shows a "Current plan" badge. Pair it with a disabled button. */
  current?: boolean;
  currentLabel?: ReactNode;
  className?: string;
};

/** A pricing plan: name, price, what is included and a call to action. Lay 2 to 4 out in a row with PlanCards. */
export function PlanCard({ name, description, price, period, features, actions, highlighted, highlightLabel, current, currentLabel, className }: PlanCardProps) {
  const t = useLabels();
  const id = useId();
  return (
    <Card role="article" aria-labelledby={id} sizeY="lg" className={cx("plan-card", highlighted && "plan-card--highlighted", current && "plan-card--current", className)}>
      <div className="plan-card__head">
        <Text as="h3" id={id} size="lg" weight="bold">{name}</Text>
        {current ? <Badge>{currentLabel === undefined ? t.currentPlan : currentLabel}</Badge> : highlighted && <Badge variant="fill" color="primary">{highlightLabel === undefined ? t.popular : highlightLabel}</Badge>}
      </div>
      {/* Always rendered, even empty, so cards in PlanCards keep the same rows. */}
      <Text size="sm" tone="muted" relaxed className="plan-card__description">{description}</Text>
      <p className="plan-card__price">
        <Text as="span" size="display" numeric className="plan-card__amount">{price}</Text>
        {period && <Text as="span" size="sm" tone="muted">{period}</Text>}
      </p>
      <div className="plan-card__actions">{actions}</div>
      {features && features.length > 0 ? (
        <ul className="plan-card__features">
          {features.map((f, i) => {
            const { label, included = true } = typeof f === "string" ? { label: f } : f;
            return (
              <li key={i} className={cx("plan-card__feature", !included && "plan-card__feature--excluded")}>
                <Icon name={included ? "check" : "x"} />
                {!included && <span className="visually-hidden">{t.notIncluded} </span>}
                {label}
              </li>
            );
          })}
        </ul>
      ) : (
        <div />
      )}
    </Card>
  );
}

/** Lays PlanCards out in equal columns, wrapping to fewer columns when the row gets narrow. */
export function PlanCards({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("plan-cards", className)}>{children}</div>;
}
