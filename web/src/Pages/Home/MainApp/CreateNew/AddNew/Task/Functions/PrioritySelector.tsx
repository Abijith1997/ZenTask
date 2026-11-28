import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { PrioritySelectorProps } from "@/Interface/Types";
import { getPriorityToken, NeuCard, PriorityKey, priorityTokens } from "@shared";

const LEVELS: PriorityKey[] = ["High", "Medium", "Low", "None"];

export const PrioritySelector = ({
  Priority,
  setPriority,
}: PrioritySelectorProps) => {
  const current = getPriorityToken(Priority);

  return (
    <div className="priority-selector">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="h-9 px-3.5 rounded-xl text-xs font-bold flex items-center gap-2 neu-btn"
            style={{
              backgroundColor:
                Priority && Priority !== "Priority" && Priority !== "None"
                  ? current.softBg
                  : undefined,
              color:
                Priority && Priority !== "Priority" && Priority !== "None"
                  ? current.text
                  : "#0F172A",
              borderColor:
                Priority && Priority !== "Priority" && Priority !== "None"
                  ? current.border
                  : undefined,
            }}
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: current.accent }}
            />
            <span>
              {Priority === "Priority" ? "Set Priority" : `Priority: ${Priority}`}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" sideOffset={6} className="z-[1000]">
          <NeuCard variant="raised" className="w-[155px] p-2">
            <DropdownMenuGroup className="flex flex-col gap-1">
              {LEVELS.map((lvl) => {
                const token = priorityTokens[lvl];
                return (
                  <DropdownMenuItem
                    key={lvl}
                    className="rounded-lg px-2.5 py-2 text-xs font-bold flex items-center gap-2 cursor-pointer hover:bg-[#DCE4EE] outline-none"
                    style={{ color: token.text }}
                    onClick={() => setPriority(lvl)}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: token.accent }}
                    />
                    <span>{lvl === "None" ? "None" : lvl}</span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          </NeuCard>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
