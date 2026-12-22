import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";

export type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Shown above the title, e.g. Breadcrumbs. */
  breadcrumbs?: ReactNode;
  /** Buttons at the end of the title row. They wrap below the title on narrow widths. */
  actions?: ReactNode;
  /** A row under the header, e.g. Tabs. Its bottom border becomes the header's. */
  tabs?: ReactNode;
  /** Tag for the title. h1 by default: there is one page header per page. */
  titleAs?: ElementType;
  className?: string;
};

/** The top of a page: breadcrumbs, the title and description, page actions and an optional tabs row. */
export function PageHeader({ title, description, breadcrumbs, actions, tabs, titleAs: Title = "h1", className }: PageHeaderProps) {
  return (
    <div className={cx("page-header", !!tabs && "page-header--tabs", className)}>
      {breadcrumbs && <div className="page-header__breadcrumbs">{breadcrumbs}</div>}
      <div className="page-header__row">
        <div className="page-header__text">
          <Title className="page-header__title">{title}</Title>
          {description && <p className="page-header__description">{description}</p>}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
      </div>
      {tabs && <div className="page-header__tabs">{tabs}</div>}
    </div>
  );
}
