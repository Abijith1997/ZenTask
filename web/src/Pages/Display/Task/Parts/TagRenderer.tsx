import { SwissBadge, parseTagsArray } from "@shared";

interface Props {
  tags: unknown;
}

export const TagRenderer = ({ tags }: Props) => {
  const parsed = parseTagsArray(tags);
  if (parsed.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {parsed.map((tagKey) => (
        <SwissBadge key={tagKey} tag={tagKey} />
      ))}
    </div>
  );
};
