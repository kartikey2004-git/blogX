/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react/prop-types */

import { Controller } from "react-hook-form";
import { Label } from "./ui/label";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ListItem from "@tiptap/extension-list-item";
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Link as LinkIcon,
  Eraser,
  Undo,
  Redo,
} from "lucide-react";

const ToolbarButton = ({ onClick, isActive, disabled, children, title }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`
      relative p-2 rounded-md transition-all duration-200 hover:bg-gray-100 
      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
      disabled:opacity-50 disabled:cursor-not-allowed
      ${
        isActive
          ? "bg-blue-100 text-blue-700 border border-blue-200"
          : "text-gray-600 hover:text-gray-900"
      }
    `}
  >
    {children}
  </button>
);

const ToolbarSeparator = () => <div className="w-px h-6 bg-gray-300 mx-1" />;

const MenuBar = ({ editor }) => {
  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt("Enter URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const removeLink = () => {
    editor.chain().focus().unsetLink().run();
  };

  return (
    <div className="flex flex-wrap items-center gap-1 p-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
      <div className="flex items-center gap-1">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
          title="Bold (Ctrl+B)"
        >
          <BoldIcon size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          title="Italic (Ctrl+I)"
        >
          <ItalicIcon size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive("underline")}
          title="Underline (Ctrl+U)"
        >
          <UnderlineIcon size={16} />
        </ToolbarButton>
      </div>

      <ToolbarSeparator />

      {/* Lists */}
      <div className="flex items-center gap-1">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
          title="Bullet List"
        >
          <List size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
          title="Numbered List"
        >
          <ListOrdered size={16} />
        </ToolbarButton>
      </div>

      <ToolbarSeparator />

      {/* Links */}
      <div className="flex items-center gap-1">
        <ToolbarButton
          onClick={addLink}
          isActive={editor.isActive("link")}
          title="Add Link"
        >
          <LinkIcon size={16} />
        </ToolbarButton>

        {editor.isActive("link") && (
          <ToolbarButton onClick={removeLink} title="Remove Link">
            <LinkIcon size={16} className="text-red-600" />
          </ToolbarButton>
        )}
      </div>

      <ToolbarSeparator />

      {/* History */}
      <div className="flex items-center gap-1">
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
          title="Undo (Ctrl+Z)"
        >
          <Undo size={16} />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
          title="Redo (Ctrl+Y)"
        >
          <Redo size={16} />
        </ToolbarButton>
      </div>

      <ToolbarSeparator />

      {/* Clear Formatting */}
      <ToolbarButton
        onClick={() =>
          editor.chain().focus().unsetAllMarks().clearNodes().run()
        }
        title="Clear Formatting"
      >
        <Eraser size={16} />
      </ToolbarButton>

      {/* Word Count */}
      <div className="ml-auto text-xs text-gray-500 bg-white px-2 py-1 rounded border">
        {editor.storage.characterCount?.characters() || 0} chars
      </div>
    </div>
  );
};

const RTE = ({
  name,
  control,
  label,
  defaultValue = "",
  placeholder = "Start writing...",
  minHeight = "200px",
  maxHeight = "400px",
  error,
  className = "",
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <Label className="inline-block mb-2 text-sm font-medium text-gray-700">
          {label}
        </Label>
      )}

      <Controller
        name={name || "content"}
        control={control}
        defaultValue={defaultValue}
        render={({ field: { onChange, value, onBlur } }) => {
          const editor = useEditor({
            extensions: [
              StarterKit.configure({
                bulletList: {
                  keepMarks: true,
                  keepAttributes: false,
                },
                orderedList: {
                  keepMarks: true,
                  keepAttributes: false,
                },
              }),
              Underline,
              Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                  class: "text-blue-600 underline hover:text-blue-800",
                },
              }),
              Bold,
              Italic,
              BulletList.configure({
                HTMLAttributes: {
                  class: "prose-bullet-list",
                },
              }),
              OrderedList.configure({
                HTMLAttributes: {
                  class: "prose-ordered-list",
                },
              }),
              ListItem,
            ],
            content: value || "",
            onUpdate: ({ editor }) => {
              onChange(editor.getHTML());
            },
            onBlur: () => {
              onBlur();
            },
            editorProps: {
              attributes: {
                class: `prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[${minHeight}] max-h-[${maxHeight}] overflow-y-auto p-4`,
                placeholder: placeholder,
              },
            },
          });

          return (
            <div
              className={`
              border border-gray-300 rounded-lg shadow-sm transition-colors duration-200
              focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500
              ${
                error
                  ? "border-red-500 focus-within:border-red-500 focus-within:ring-red-500"
                  : ""
              }
            `}
            >
              <MenuBar editor={editor} />
              <div
                className="relative bg-white rounded-b-lg"
                style={{ minHeight, maxHeight }}
              >
                <EditorContent
                  editor={editor}
                  className={`
                    prose prose-sm max-w-none p-4 min-h-full
                    [&_.ProseMirror]:outline-none 
                    [&_.ProseMirror]:min-h-full
                    [&_.ProseMirror_p]:mb-2
                    [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-6
                    [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6
                    [&_.ProseMirror_li]:mb-1
                    [&_.ProseMirror_a]:text-blue-600 [&_.ProseMirror_a]:underline
                    [&_.ProseMirror]:placeholder:text-gray-400
                  `}
                />

                {/* Placeholder when empty */}
                {(!value || value === "<p></p>") && (
                  <div className="absolute top-4 left-4 text-gray-400 pointer-events-none select-none">
                    {placeholder}
                  </div>
                )}
              </div>
            </div>
          );
        }}
      />

      {error && <p className="mt-1 text-sm text-red-600">{error.message}</p>}
    </div>
  );
};

export default RTE;
