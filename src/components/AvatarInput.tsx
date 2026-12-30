"use client";

import { useRef, useState } from "react";
import { cx } from "./cx";
import { Avatar, type AvatarProps } from "./Avatar";
import { Button } from "./Button";
import { cropImage, type CropArea } from "./crop";
import { EmojiPicker } from "./EmojiPicker";
import { Icon, type IconType } from "./Icon";
import { ImageCropper } from "./ImageCropper";
import { useLabels } from "./Locale";
import { Modal } from "./Modal";
import { Popover } from "./Popover";
import { Text } from "./Text";

type Shared = {
  /** Accessible name, and the hue of the placeholder. */
  name?: string;
  size?: AvatarProps["size"];
  shape?: AvatarProps["shape"];
  /** Icon in the empty placeholder. */
  placeholderIcon?: IconType;
  disabled?: boolean;
  className?: string;
};

export type AvatarInputProps = Shared & {
  /** Image URL to show. Leave it out to show the picked file. */
  value?: string;
  defaultValue?: string;
  /** Called with the picked file (upload it here) and a local URL to preview it. */
  onChange?: (file: File, previewUrl: string) => void;
  /** File types the picker offers. */
  accept?: string;
  /** Crop the picked image in a dialog first; onChange then gets the cropped file. */
  crop?: boolean;
};

/** An avatar with a + at its bottom right. Clicking opens the file picker; the picked image shows right away and onChange gets the file to upload. */
export function AvatarInput({ value, defaultValue, onChange, accept = "image/*", crop, name: nameProp, size = "xl", shape, placeholderIcon = "user", disabled, className }: AvatarInputProps) {
  const t = useLabels();
  const name = nameProp ?? t.photo;
  const [own, setOwn] = useState(defaultValue);
  const input = useRef<HTMLInputElement>(null);
  const preview = useRef<string>(null);
  const src = value ?? own;
  const [picked, setPicked] = useState<Picked | null>(null);
  const closeCrop = () => {
    if (picked) URL.revokeObjectURL(picked.url);
    setPicked(null);
  };
  const finish = (file: File) => {
    if (preview.current) URL.revokeObjectURL(preview.current);
    const url = (preview.current = URL.createObjectURL(file));
    setOwn(url);
    onChange?.(file, url);
  };
  return (
    <span className={cx("avatar-input", className)}>
      <button type="button" className="avatar-input__button" disabled={disabled} aria-label={src ? t.changePicture(name) : t.uploadPicture(name)} onClick={() => input.current?.click()}>
        <Avatar name={name} src={src} icon={placeholderIcon} size={size} shape={shape} badge={<span className={cx("avatar-input__add", src && "avatar-input__add--edit")} aria-hidden><Icon name={src ? "pencil" : "plus"} /></span>} />
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (crop) setPicked({ file, url: URL.createObjectURL(file) });
          else finish(file);
        }}
      />
      {crop && <CropDialog picked={picked} name={name} round={!shape || shape === "circle"} onClose={closeCrop} onSave={finish} />}
    </span>
  );
}

type Picked = { file: File; url: string };

// Stays mounted while closed, so the browser returns focus to the avatar.
function CropDialog({ picked, name, round, onClose, onSave }: { picked: Picked | null; name: string; round: boolean; onClose: () => void; onSave: (file: File) => void }) {
  const t = useLabels();
  const [area, setArea] = useState<CropArea | null>(null);
  const [status, setStatus] = useState<"saving" | "failed" | null>(null);
  const close = () => {
    setArea(null);
    setStatus(null);
    onClose();
  };
  const save = async () => {
    if (!area || !picked) return;
    const { file, url } = picked;
    setStatus("saving");
    try {
      // JPEG and WebP keep their format; anything else becomes a PNG, which keeps transparency.
      const type = ["image/jpeg", "image/webp"].includes(file.type) ? file.type : "image/png";
      const blob = await cropImage(url, area, { type });
      onSave(new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${blob.type.split("/")[1].replace("jpeg", "jpg")}`, { type: blob.type }));
      close();
    } catch {
      setStatus("failed");
    }
  };
  return (
    <Modal
      open={!!picked}
      onClose={close}
      dismissible={false}
      title={t.cropPicture(name)}
      footer={
        <>
          <Button variant="ghost" onClick={close}>{t.cancel}</Button>
          <Button variant="fill" color="primary" disabled={!area || status === "saving"} onClick={save}>{t.save}</Button>
        </>
      }
    >
      {picked && <ImageCropper src={picked.url} shape={round ? "round" : "rect"} rotatable onChange={setArea} />}
      {status === "failed" && <Text size="sm" role="alert">{t.cropFailed}</Text>}
    </Modal>
  );
}

export type EmojiInputProps = Shared & {
  value?: string;
  defaultValue?: string;
  onChange?: (emoji: string) => void;
};

/** Like AvatarInput, but the + opens an EmojiPicker, e.g. for a project or workspace icon. */
export function EmojiInput({ value, defaultValue, onChange, name: nameProp, size = "xl", shape, placeholderIcon = "smilePlus", disabled, className }: EmojiInputProps) {
  const t = useLabels();
  const name = nameProp ?? t.icon;
  const [own, setOwn] = useState(defaultValue);
  const emoji = value ?? own;
  return (
    <Popover
      className={cx("avatar-input", className)}
      panelClassName="reactions__picker"
      panelLabel={t.choosePicture(name)}
      trigger={(props) => (
        <button {...props} type="button" className="avatar-input__button" disabled={disabled} aria-label={emoji ? t.changePicture(name) : t.choosePicture(name)}>
          <Avatar name={name} emoji={emoji} icon={placeholderIcon} size={size} shape={shape} badge={<span className={cx("avatar-input__add", emoji && "avatar-input__add--edit")} aria-hidden><Icon name={emoji ? "pencil" : "plus"} /></span>} />
        </button>
      )}
      content={(close) => (
        <EmojiPicker autoFocus selected={emoji ? [emoji] : []} onSelect={(e) => { setOwn(e); onChange?.(e); close(); }} />
      )}
    />
  );
}
