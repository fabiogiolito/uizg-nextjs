"use client";

import { cx } from "./cx";
import { Button } from "./Button";
import { CircularProgress } from "./CircularProgress";
import { Icon } from "./Icon";
import { useLabels } from "./Locale";

export type AttachmentData = {
  id: string;
  type: "image" | "file";
  name: string;
  /** Image source or file link. */
  url?: string;
  /** Human-readable size, e.g. "2.4 MB". */
  size?: string;
  /** Still uploading: true spins, a number 0–100 fills a ring. Give url a local preview meanwhile (URL.createObjectURL(file)). */
  uploading?: boolean | number;
  /** The upload failed: a danger outline and this message, with a retry button when onRetry is set. */
  error?: string;
};

export type AttachmentProps = {
  attachment: AttachmentData;
  size?: "sm" | "md";
  onRemove?: () => void;
  onClick?: () => void;
  /** Shown over a failed attachment (one with error). */
  onRetry?: () => void;
  className?: string;
};

const extension = (name: string) => (name.includes(".") ? name.split(".").pop()!.toUpperCase().slice(0, 4) : "");
const baseName = (name: string) => (name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : name);

/** Square thumbnail for an image or file. */
export function Attachment({ attachment, size = "md", onRemove, onClick, onRetry, className }: AttachmentProps) {
  const t = useLabels();
  const isImage = attachment.type === "image" && attachment.url;
  const Tag = onClick ? "button" : "div";
  const { uploading, error } = attachment;
  // 0% is still uploading, so test the type, not truthiness. A failed upload isn't uploading anymore.
  const isUploading = !error && (uploading === true || typeof uploading === "number");
  const pct = typeof uploading === "number" ? Math.round(uploading) : undefined;
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      aria-busy={isUploading || undefined}
      className={cx("attachment", `attachment--${attachment.type}`, size === "sm" && "attachment--sm", isUploading && "attachment--uploading", error && "attachment--error", className)}
      title={[attachment.name, attachment.size, isUploading && t.uploading(pct), error].filter(Boolean).join(" · ")}
    >
      {isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="attachment__image" src={attachment.url} alt={attachment.name} draggable={false} />
      ) : (
        <>
          <span className="attachment__ext">{extension(attachment.name)}</span>
          <span className="attachment__name">{baseName(attachment.name)}</span>
        </>
      )}
      {isUploading && (
        <span className="attachment__progress">
          <CircularProgress size="sm" value={pct} label={t.uploadingFile(attachment.name)} />
        </span>
      )}
      {error && (
        <span className="attachment__progress">
          {onRetry ? (
            <Button size="sm" variant="ghost" icon="rotateCw" aria-label={t.retryFile(attachment.name)} title={error} className="attachment__retry" onClick={(e) => { e.stopPropagation(); onRetry(); }} />
          ) : (
            <Icon name="circleAlert" className="attachment__error-icon" />
          )}
          <span className="visually-hidden" role="status">{`${attachment.name}: ${error}`}</span>
        </span>
      )}
      {onRemove && (
        <Button size="sm" variant="ghost" icon="x" aria-label={t.removeAttachment} className="attachment__remove" onClick={(e) => { e.stopPropagation(); onRemove(); }} />
      )}
    </Tag>
  );
}
