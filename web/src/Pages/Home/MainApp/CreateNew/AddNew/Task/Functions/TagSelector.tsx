import { TagProps } from "@/Interface/Types";
import { TagKey, tagTokens } from "@shared";

const TAG_LIST: TagKey[] = ["work", "personal", "idea"];

export const TagSelector = ({ tags, setTags }: TagProps) => {
  const toggleTag = (e: React.MouseEvent<HTMLButtonElement>, key: TagKey) => {
    e.preventDefault();
    if (tags.includes(key)) {
      setTags(tags.filter((t) => t !== key));
    } else {
      setTags([...tags, key]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {TAG_LIST.map((key) => {
        const token = tagTokens[key];
        const selected = tags.includes(key);
        return (
          <button
            key={key}
            type="button"
            aria-pressed={selected}
            onClick={(e) => toggleTag(e, key)}
            className="h-8 px-3 rounded-none text-xs uppercase tracking-[0.08em] transition-colors duration-200"
            style={{
              backgroundColor: selected ? token.activeBg : token.bg,
              color: selected ? token.activeText : token.text,
              border: `1px solid ${selected ? "#000000" : token.border}`,
            }}
          >
            {token.label}
          </button>
        );
      })}
    </div>
  );
};
