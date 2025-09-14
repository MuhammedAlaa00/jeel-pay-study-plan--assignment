import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface TagInputProps {
  defaultValue: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
}

export function TagInput({
  defaultValue = [],
  onChange,
  placeholder = "Add tags...",
  maxTags = 8,
}: TagInputProps) {
  const [tags, setTags] = useState<string[]>(defaultValue);
  const [inputValue, setInputValue] = useState("");

  // No automatic onChange call in useEffect to prevent infinite loops

  // Update internal state when defaultValue changes
  useEffect(() => {
    setTags(defaultValue);
  }, [defaultValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && inputValue === "" && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const addTag = () => {
    const trimmedInput = inputValue.trim();
    if (trimmedInput === "") return;

    // Handle comma-separated values
    const newTags = trimmedInput
      .split(",")
      .map(tag => tag.trim())
      .filter(tag => tag !== "" && !tags.includes(tag));

    if (newTags.length > 0 && tags.length + newTags.length <= maxTags) {
      const updatedTags = [...tags, ...newTags];
      setTags(updatedTags);
      setInputValue("");
      // Call onChange directly with the new tags
      onChange(updatedTags);
    }
  };

  const removeTag = (indexToRemove: number) => {
    const updatedTags = tags.filter((_, index) => index !== indexToRemove);
    setTags(updatedTags);
    // Call onChange directly with the updated tags
    onChange(updatedTags);
  };

  return (
    <div className="border rounded-md p-2 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag, index) => (
          <Badge key={index} variant="secondary" className="px-2 py-1 text-xs">
            {tag}
            <button
              type="button"
              className="ml-1 hover:text-destructive focus:outline-none"
              onClick={() => removeTag(index)}
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      <div className="flex items-center">
        <Input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          onBlur={addTag}
          placeholder={tags.length === 0 ? placeholder : ""}
          className="border-0 shadow-none focus-visible:ring-0 p-0 text-sm"
        />
      </div>
      <div className="text-xs text-muted-foreground mt-2">
        Press Enter or comma to add tags. {maxTags - tags.length} tags remaining.
      </div>
    </div>
  );
}
