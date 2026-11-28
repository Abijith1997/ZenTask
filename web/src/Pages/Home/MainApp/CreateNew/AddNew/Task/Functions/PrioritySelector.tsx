import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { IconChevronDown } from "@tabler/icons-react";
import { PrioritySelectorProps } from "@/Interface/Types";
import { getPriorityToken, PriorityKey, priorityTokens, SwissCard } from "@shared";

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
            className="h-9 px-3.5 rounded-none border border-[#000000] bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F1E8] text-xs uppercase tracking-[0.08em] flex items-center gap-2.5 transition-colors duration-200"
          >
            <span
              className="w-2.5 h-0.5 shrink-0"
              style={{ backgroundColor: current.ruleColor }}
              aria-hidden="true"
            />
            <span>
              {Priority === "Priority" ? "Priority" : `Priority: ${Priority}`}
            </span>
            <IconChevronDown size={14} className="text-[#000000] shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent
            align="start"
            sideOffset={6}
            className="z-[1500]"
            onClick={(e) => e.stopPropagation()}
          >
            <SwissCard
              variant="overlay"
              backgroundColor="#FFFFFF"
              className="w-[175px] p-1.5 divide-y divide-[#E5E7EB]"
            >
              <DropdownMenuGroup className="flex flex-col">
                {LEVELS.map((lvl) => {
                  const token = priorityTokens[lvl];
                  return (
                    <DropdownMenuItem
                      key={lvl}
                      className="px-3 py-2 text-xs uppercase tracking-[0.08em] text-[#000000] flex items-center gap-2.5 cursor-pointer hover:bg-[#F5F1E8] outline-none"
                      onSelect={() => setPriority(lvl)}
                    >
                      <span
                        className="w-2.5 h-0.5 shrink-0"
                        style={{ backgroundColor: token.ruleColor }}
                        aria-hidden="true"
                      />
                      <span>{lvl}</span>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuGroup>
            </SwissCard>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>
    </div>
  );
};
