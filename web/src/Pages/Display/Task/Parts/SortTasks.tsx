import { SortTasksProps } from "@/Interface/Types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { IconSortAscending, IconSortDescending } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { SwissButton, SwissCard } from "@shared";

export const SortTasks = ({
  sortCriterion,
  setSortCriterion,
}: SortTasksProps) => {
  const [displaySort, setDisplaySort] = useState<string>("Sort By");

  useEffect(() => {
    if (sortCriterion === "default") {
      setDisplaySort("Sort By");
    } else if (sortCriterion === "dateAsc") {
      setDisplaySort("Due Date ↑");
    } else if (sortCriterion === "dateDesc") {
      setDisplaySort("Due Date ↓");
    } else if (sortCriterion === "priorityAsc") {
      setDisplaySort("Priority ↑");
    } else if (sortCriterion === "priorityDesc") {
      setDisplaySort("Priority ↓");
    }
  }, [sortCriterion]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div>
          <SwissButton variant="outline" size="sm" ariaLabel="Sort tasks">
            <span>{sortCriterion === "default" ? "Sort By" : displaySort}</span>
          </SwissButton>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="z-[1000]">
        <SwissCard
          variant="overlay"
          className="w-[185px] p-1.5 flex flex-col divide-y divide-[#E5E7EB]"
        >
          <DropdownMenuItem
            className="text-xs uppercase tracking-[0.08em] text-[#000000] flex items-center justify-between cursor-pointer hover:bg-[#F5F1E8] px-3 py-2.5 outline-none"
            onClick={() => setSortCriterion("dateAsc")}
          >
            <span>Date (Earliest)</span>
            <IconSortAscending size={14} />
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs uppercase tracking-[0.08em] text-[#000000] flex items-center justify-between cursor-pointer hover:bg-[#F5F1E8] px-3 py-2.5 outline-none"
            onClick={() => setSortCriterion("dateDesc")}
          >
            <span>Date (Latest)</span>
            <IconSortDescending size={14} />
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs uppercase tracking-[0.08em] text-[#000000] flex items-center justify-between cursor-pointer hover:bg-[#F5F1E8] px-3 py-2.5 outline-none"
            onClick={() => setSortCriterion("priorityDesc")}
          >
            <span>Priority (High)</span>
            <IconSortDescending size={14} />
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs uppercase tracking-[0.08em] text-[#000000] flex items-center justify-between cursor-pointer hover:bg-[#F5F1E8] px-3 py-2.5 outline-none"
            onClick={() => setSortCriterion("priorityAsc")}
          >
            <span>Priority (Low)</span>
            <IconSortAscending size={14} />
          </DropdownMenuItem>
        </SwissCard>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
