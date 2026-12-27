import { cx } from "./cx";
import { Button } from "./Button";
import { CircularProgress } from "./CircularProgress";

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
};

export type AttachmentProps = {
  attachment: AttachmentData;
  size?: "sm" | "md";
  onRemove?: () => void;
  onClick?: () => void;
  className?: string;
};

const extension = (name: string) => (name.includes(".") ? name.split(".").pop()!.toUpperCase().slice(0, 4) : "");
const baseName = (name: string) => (name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : name);

/** Square thumbnail for an image or file. */
export function Attachment({ attachment, size = "md", onRemove, onClick, className }: AttachmentProps) {
  const isImage = attachment.type === "image" && attachment.url;
  const Tag = onClick ? "button" : "div";
  const { uploading } = attachment;
  // 0% is still uploading, so test the type, not truthiness.
  const isUploading = uploading === true || typeof uploading === "number";
  const pct = typeof uploading === "number" ? Math.round(uploading) : undefined;
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      aria-busy={isUploading || undefined}
      className={cx("attachment", `attachment--${attachment.type}`, size === "sm" && "attachment--sm", isUploading && "attachment--uploading", className)}
      title={[attachment.name, attachment.size, isUploading && `uploading${pct !== undefined ? ` ${pct}%` : ""}`].filter(Boolean).join(" · ")}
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
          <CircularProgress size="sm" value={pct} label={`Uploading ${attachment.name}`} />
        </span>
      )}
      {onRemove && (
        <Button size="sm" variant="ghost" icon="x" aria-label="Remove attachment" className="attachment__remove" onClick={(e) => { e.stopPropagation(); onRemove(); }} />
      )}
    </Tag>
  );
}
