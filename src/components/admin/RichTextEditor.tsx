"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo2,
  Redo2,
  Maximize2,
  Minimize2,
} from "lucide-react";

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertLink = () => {
    const url = window.prompt("Enter URL (https://... or /page):");
    if (url) exec("createLink", url);
  };

  const insertImage = () => {
    const url = window.prompt("Enter image path (e.g. /images/temple-exterior.jpg):");
    if (url) exec("insertImage", url);
  };

  return (
    <div
      className={`rounded-xl border border-[#DFB668] bg-[#FFFDF8] overflow-hidden ${
        expanded ? "fixed inset-4 z-50 flex flex-col shadow-2xl" : ""
      }`}
    >
      {/* Toolbar matching Image 15 */}
      <div className="bg-[#FDF1D6] border-b border-[#E2BA6F] px-3 py-2 flex flex-wrap items-center gap-1 text-[#4A1C12]">
        <select
          onChange={(e) => exec("formatBlock", e.target.value)}
          defaultValue="p"
          className="rounded-md bg-[#FFFDF8] border border-[#E2BA6F] px-2 py-1 text-xs font-medium mr-1"
        >
          <option value="p">Paragraph</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="blockquote">Quote</option>
        </select>

        <button type="button" onClick={() => exec("bold")} title="Bold" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("italic")} title="Italic" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("underline")} title="Underline" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <Underline className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-[1px] bg-[#DFB668] mx-1" />

        <button type="button" onClick={() => exec("justifyLeft")} title="Align Left" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <AlignLeft className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("justifyCenter")} title="Align Center" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <AlignCenter className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("justifyRight")} title="Align Right" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <AlignRight className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-[1px] bg-[#DFB668] mx-1" />

        <button type="button" onClick={() => exec("insertUnorderedList")} title="Bullet List" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <List className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("insertOrderedList")} title="Numbered List" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <ListOrdered className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-[1px] bg-[#DFB668] mx-1" />

        <button type="button" onClick={insertLink} title="Insert Link" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <LinkIcon className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={insertImage} title="Insert Image URL" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <ImageIcon className="w-3.5 h-3.5" />
        </button>

        <span className="h-4 w-[1px] bg-[#DFB668] mx-1" />

        <button type="button" onClick={() => exec("undo")} title="Undo" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("redo")} title="Redo" className="p-1.5 rounded hover:bg-[#F3D7A3]">
          <Redo2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          title="Toggle Expand"
          className="ml-auto p-1.5 rounded hover:bg-[#F3D7A3]"
        >
          {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Editable Content Surface */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className={`p-4 text-sm text-[#3B1A12] focus:outline-none overflow-y-auto prose prose-sm max-w-none ${
          expanded ? "flex-1" : "min-h-[220px] max-h-[380px]"
        }`}
      />
    </div>
  );
}
