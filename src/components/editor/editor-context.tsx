"use client";

import { createContext, useContext, type ReactNode } from "react";

export type EditorMode = "edit" | "preview";
export type DeviceMode = "desktop" | "mobile";

export interface EditorContextValue {
  mode: EditorMode;
  device: DeviceMode;
  selectedPath: string | null;
  selectedSectionId: string | null;
  setSelectedPath: (path: string | null) => void;
  setSelectedSectionId: (id: string | null) => void;
}

const defaultEditor: EditorContextValue = {
  mode: "preview",
  device: "desktop",
  selectedPath: null,
  selectedSectionId: null,
  setSelectedPath: () => {},
  setSelectedSectionId: () => {},
};

const EditorContext = createContext<EditorContextValue>(defaultEditor);

export function EditorProvider({
  value,
  children,
}: {
  value: EditorContextValue;
  children: ReactNode;
}) {
  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor() {
  return useContext(EditorContext);
}
