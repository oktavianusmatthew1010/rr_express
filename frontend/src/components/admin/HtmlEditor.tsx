import { useEffect, useMemo, useRef } from "react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
  Quote,
  Link as LinkIcon,
  RemoveFormatting,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { htmlToPlainText } from "@/lib/html";
import { cn } from "@/lib/utils";

interface HtmlEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeightClassName?: string;
  className?: string;
}

const normalizeHtml = (html: string) => {
  const trimmed = html.trim();

  if (
    !trimmed ||
    trimmed === "<br>" ||
    trimmed === "<div><br></div>" ||
    trimmed === "<p><br></p>"
  ) {
    return "";
  }

  return html;
};

const toolbarButtons = [
  { command: "bold", icon: Bold, label: "Bold" },
  { command: "italic", icon: Italic, label: "Italic" },
  { command: "underline", icon: Underline, label: "Underline" },
  { command: "insertUnorderedList", icon: List, label: "Bullet List" },
  { command: "insertOrderedList", icon: ListOrdered, label: "Numbered List" },
  { command: "formatBlock", value: "h2", icon: Heading2, label: "Heading" },
  { command: "formatBlock", value: "blockquote", icon: Quote, label: "Quote" },
];

const HtmlEditor = ({
  value,
  onChange,
  placeholder = "Start writing...",
  minHeightClassName = "min-h-[140px]",
  className,
}: HtmlEditorProps) => {
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML === value) return;

    editorRef.current.innerHTML = value || "";
  }, [value]);

  const hasContent = useMemo(() => htmlToPlainText(value).length > 0, [value]);

  const syncContent = () => {
    if (!editorRef.current) return;
    onChange(normalizeHtml(editorRef.current.innerHTML));
  };

  const runCommand = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    syncContent();
  };

  const insertLink = () => {
    const url = window.prompt("Enter URL");
    if (!url) return;
    runCommand("createLink", url);
  };

  return (
    <div className={cn("glass-panel rounded-2xl", className)}>
      <div className="flex flex-wrap gap-2 border-b border-hairline-variant px-3 py-2">
        {toolbarButtons.map(({ command, value: commandValue, icon: Icon, label }) => (
          <Button
            key={`${command}-${commandValue || label}`}
            type="button"
            variant="outline"
            size="sm"
            className="h-8 px-2 text-ink-variant"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand(command, commandValue)}
            title={label}
          >
            <Icon className="h-4 w-4" />
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 px-2 text-ink-variant"
          onMouseDown={(event) => event.preventDefault()}
          onClick={insertLink}
          title="Insert Link"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 px-2 text-ink-variant"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => runCommand("removeFormat")}
          title="Clear Formatting"
        >
          <RemoveFormatting className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative">
        {!hasContent && (
          <div className="pointer-events-none absolute left-4 top-3 text-sm text-ink-variant/70">
            {placeholder}
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className={cn(
            "prose prose-sm max-w-none px-4 py-3 focus:outline-none",
            minHeightClassName
          )}
          onInput={syncContent}
        />
      </div>

      <div className="border-t border-hairline-variant px-4 py-2 text-xs text-ink-variant">
        This field is saved as HTML.
      </div>
    </div>
  );
};

export default HtmlEditor;
