"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  Link2,
  Trash2,
} from "lucide-react";
import { useEditor } from "@/components/editor/editor-context";
import { sanitizeRichText } from "@/components/editor/editable";
import { useSiteContent } from "@/content";
import { removeByPath } from "@/lib/paths";

function findSelectedElement(path: string) {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-edit-path]")).find(
    (node) => node.getAttribute("data-edit-path") === path,
  );
}

export function BlockToolbar() {
  const editor = useEditor();
  const { updatePath, setContent } = useSiteContent();
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const [blockType, setBlockType] = useState<string>("text");
  const path = editor.selectedPath;

  useEffect(() => {
    if (!path || editor.mode !== "edit") {
      const frame = requestAnimationFrame(() => setPosition(null));
      return () => cancelAnimationFrame(frame);
    }

    const update = () => {
      const element = findSelectedElement(path);

      if (!element) {
        setPosition(null);
        return;
      }

      const rect = element.getBoundingClientRect();
      setBlockType(element.dataset.blockType ?? "text");
      setPosition({
        top: Math.max(8, rect.top - 52),
        left: Math.min(window.innerWidth - 472, Math.max(8, rect.left)),
      });
    };

    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [path, editor.mode]);

  if (!path || editor.mode !== "edit" || !position) return null;

  const element = findSelectedElement(path);

  const runCommand = (command: string, value?: string) => {
    if (!element) return;

    element.focus();
    document.execCommand(command, false, value);
    updatePath(path, sanitizeRichText(element.innerHTML));
  };

  const setPlainValue = (value: string) => {
    updatePath(path, value);
  };

  const removeBlock = () => {
    const segments = path.split(".");
    const last = segments[segments.length - 1];

    if (/^\d+$/.test(last)) {
      setContent((current) => removeByPath(current, segments.slice(0, -1).join(".")));
    } else {
      updatePath(path, "");
    }

    editor.setSelectedPath(null);
  };

  const changeImage = () => {
    const next = window.prompt("Image URL", element?.getAttribute("src") || "");

    if (next !== null) setPlainValue(next.trim());
  };

  const changeAlt = () => {
    if (!path.endsWith(".src")) return;
    const altPath = `${path.slice(0, -4)}.alt`;
    const next = window.prompt("Image description");

    if (next !== null) updatePath(altPath, next.trim());
  };

  const changeLink = () => {
    const next = window.prompt("Link URL", "https://");

    if (next && next.trim()) runCommand("createLink", next.trim());
  };

  return (
    <div
      className="editor-toolbar fixed z-[1400] flex items-center gap-1 rounded-[6px] border border-white/10 bg-[#18202C] p-1.5 text-white"
      style={{ top: position.top, left: position.left }}
      onMouseDown={(event) => event.preventDefault()}
    >
      {blockType === "text" ? (
        <>
          <ToolbarButton label="Bold" onClick={() => runCommand("bold")}>
            <Bold className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton label="Italic" onClick={() => runCommand("italic")}>
            <Italic className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton label="Add link" onClick={changeLink}>
            <Link2 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <span className="mx-1 h-5 w-px bg-white/15" />
          <ToolbarButton label="Heading 1" onClick={() => runCommand("formatBlock", "<h1>")}>
            <Heading1 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton label="Heading 2" onClick={() => runCommand("formatBlock", "<h2>")}>
            <Heading2 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton label="Heading 3" onClick={() => runCommand("formatBlock", "<h3>")}>
            <Heading3 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton label="Heading 4" onClick={() => runCommand("formatBlock", "<h4>")}>
            <Heading4 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <span className="mx-1 h-5 w-px bg-white/15" />
          <ToolbarButton label="Align left" onClick={() => runCommand("justifyLeft")}>
            <AlignLeft className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton label="Align center" onClick={() => runCommand("justifyCenter")}>
            <AlignCenter className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton label="Align right" onClick={() => runCommand("justifyRight")}>
            <AlignRight className="h-3.5 w-3.5" />
          </ToolbarButton>
        </>
      ) : null}

      {blockType === "image" ? (
        <>
          <ToolbarButton label="Replace image" onClick={changeImage}>
            <ImagePlus className="h-3.5 w-3.5" />
          </ToolbarButton>
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={changeAlt}
            className="rounded-md px-2.5 py-1.5 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            Alt text
          </button>
        </>
      ) : null}

      {blockType === "button" ? (
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            const next = window.prompt("Button label");

            if (next !== null) setPlainValue(next.trim());
          }}
          className="rounded-md px-2.5 py-1.5 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          Edit label
        </button>
      ) : null}

      <span className="mx-1 h-5 w-px bg-white/15" />
      <ToolbarButton label="Delete block" onClick={removeBlock} danger>
        <Trash2 className="h-3.5 w-3.5" />
      </ToolbarButton>
    </div>
  );
}

function ToolbarButton({
  label,
  onClick,
  children,
  danger = false,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-md transition-colors ${
        danger ? "text-red-300 hover:bg-red-500/20 hover:text-red-200" : "text-white/75 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
