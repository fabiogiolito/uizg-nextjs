"use client";

import { useRef, useState } from "react";
import { cx } from "./cx";
import { Avatar, type AvatarProps } from "./Avatar";
import { EmojiPicker } from "./EmojiPicker";
import { Icon, type IconType } from "./Icon";
import { Popover } from "./Popover";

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
};

/** An avatar with a + at its bottom right. Clicking opens the file picker; the picked image shows right away and onChange gets the file to upload. */
export function AvatarInput({ value, defaultValue, onChange, accept = "image/*", name = "Photo", size = "xl", shape, placeholderIcon = "user", disabled, className }: AvatarInputProps) {
  const [own, setOwn] = useState(defaultValue);
  const input = useRef<HTMLInputElement>(null);
  const preview = useRef<string>(null);
  const src = value ?? own;
  return (
    <span className={cx("avatar-input", className)}>
      <button type="button" className="avatar-input__button" disabled={disabled} aria-label={src ? `Change ${name.toLowerCase()}` : `Upload ${name.toLowerCase()}`} onClick={() => input.current?.click()}>
        <Avatar name={name} src={src} icon={placeholderIcon} size={size} shape={shape} badge={<span className="avatar-input__add" aria-hidden><Icon name={src ? "pencil" : "plus"} /></span>} />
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
          if (preview.current) URL.revokeObjectURL(preview.current);
          const url = (preview.current = URL.createObjectURL(file));
          setOwn(url);
          onChange?.(file, url);
        }}
      />
    </span>
  );
}

export type EmojiInputProps = Shared & {
  value?: string;
  defaultValue?: string;
  onChange?: (emoji: string) => void;
};

/** Like AvatarInput, but the + opens an EmojiPicker, e.g. for a project or workspace icon. */
export function EmojiInput({ value, defaultValue, onChange, name = "Icon", size = "xl", shape, placeholderIcon = "smilePlus", disabled, className }: EmojiInputProps) {
  const [own, setOwn] = useState(defaultValue);
  const emoji = value ?? own;
  return (
    <Popover
      className={cx("avatar-input", className)}
      panelClassName="reactions__picker"
      panelLabel={`Choose ${name.toLowerCase()}`}
      trigger={(props) => (
        <button {...props} type="button" className="avatar-input__button" disabled={disabled} aria-label={emoji ? `Change ${name.toLowerCase()}` : `Choose ${name.toLowerCase()}`}>
          <Avatar name={name} emoji={emoji} icon={placeholderIcon} size={size} shape={shape} badge={<span className="avatar-input__add" aria-hidden><Icon name={emoji ? "pencil" : "plus"} /></span>} />
        </button>
      )}
      content={(close) => (
        <EmojiPicker autoFocus selected={emoji ? [emoji] : []} onSelect={(e) => { setOwn(e); onChange?.(e); close(); }} />
      )}
    />
  );
}
