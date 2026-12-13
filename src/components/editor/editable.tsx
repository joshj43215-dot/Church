"use client";

import DOMPurify from "isomorphic-dompurify";
import {
  createElement,
  type ElementType,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useEditor } from "@/components/editor/editor-context";
import { useSiteContent } from "@/content";
import { useLanguage } from "@/lib/i18n";

export function sanitizeRichText(html: string) {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "a", "span", "br", "div", "p", "h1", "h2", "h3", "h4"],
    ALLOWED_ATTR: ["href", "target", "rel", "style"],
  });
}

type EditableTag = ElementType;

export function EditableText({
  path,
  value,
  as: Tag = "span",
  className = "",
  ...props
}: {
  path?: string;
  value: string;
  as?: EditableTag;
  className?: string;
  [key: string]: unknown;
}) {
  const editor = useEditor();
  const { updatePath } = useSiteContent();
  const { language, t } = useLanguage();
  const isEditable = editor.mode === "edit" && Boolean(path);
  const selected = Boolean(path && editor.selectedPath === path);
  const displayValue = !isEditable && language !== "en" ? t(path ?? value, value) : value;

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (!isEditable || !path) return;

    event.preventDefault();
    event.stopPropagation();
    editor.setSelectedPath(path);

    const element = event.currentTarget;
    element.contentEditable = "true";
    element.focus();
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!isEditable || !path) return;

    const element = event.currentTarget;
    element.contentEditable = "false";
    updatePath(path, sanitizeRichText(element.innerHTML));
  };

  return createElement(Tag, {
    ...props,
    className: `${className} ${isEditable ? "editor-block" : ""} ${selected ? "is-selected" : ""}`.trim(),
    "data-edit-path": isEditable ? path : undefined,
    "data-block-type": isEditable ? "text" : undefined,
    onClick: handleClick,
    onBlur: isEditable ? handleBlur : undefined,
    suppressContentEditableWarning: true,
    dangerouslySetInnerHTML: { __html: sanitizeRichText(displayValue) },
  });
}

export function EditableZone({
  path,
  type = "image",
  buttonType,
  as: Tag = "div",
  className = "",
  children,
  ...props
}: {
  path?: string;
  type?: "image" | "button";
  buttonType?: "button" | "submit" | "reset";
  as?: EditableTag;
  className?: string;
  children?: ReactNode;
  [key: string]: unknown;
}) {
  const editor = useEditor();
  const isEditable = editor.mode === "edit" && Boolean(path);
  const selected = Boolean(path && editor.selectedPath === path);

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (!isEditable || !path) return;

    event.preventDefault();
    event.stopPropagation();
    editor.setSelectedPath(path);
  };

  return createElement(
    Tag,
    {
      ...props,
      className: `${className} ${isEditable ? "editor-block" : ""} ${selected ? "is-selected" : ""}`.trim(),
      "data-edit-path": isEditable ? path : undefined,
      "data-block-type": isEditable ? type : undefined,
      type: buttonType ?? props.type,
      onClick: handleClick,
    },
    children,
  );
}
