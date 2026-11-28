"use client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@radix-ui/react-accordion";
import { cn } from "@/lib/utils";
import { IconCaretDown, IconHome, IconNotes } from "@tabler/icons-react";
import { handleNavigation } from "../Functions/Functions";
import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { LeftBarProps } from "@/Interface/Types";
import { LogoSVG } from "@/SVG/SVGs";
import { SwissButton, swissPalette, tagTokens } from "@shared";

export const LeftBar = ({
  setCurrentPage,
  isFilterActive,
  setFilterCategory,
  filterActive,
  filterCategory,
  currentPage,
}: LeftBarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(true);

  const callHandleNavigation = (page: string) => {
    handleNavigation({ page, setCurrentPage });
  };

  const categories = [
    { id: "all", name: "All Tasks", rule: swissPalette.black },
    { id: "personal", name: tagTokens.personal.label, rule: tagTokens.personal.indicator },
    { id: "work", name: tagTokens.work.label, rule: tagTokens.work.indicator },
    { id: "idea", name: tagTokens.idea.label, rule: tagTokens.idea.indicator },
  ];

  const filterTasksbyCategory = (category: string) => {
    if (category === "all") {
      isFilterActive(false);
      setFilterCategory("all");
      setCurrentPage("Main");
      return;
    }
    if (category === filterCategory && filterActive) {
      isFilterActive(false);
      setFilterCategory("all");
    } else {
      isFilterActive(true);
      setFilterCategory(category);
      setCurrentPage("Main");
    }
  };

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        "h-screen bg-[#FFFFFF] text-[#000000] border-r border-[#E5E7EB] transition-[width] duration-200 flex flex-col",
        isCollapsed ? "w-[80px]" : "w-[256px]"
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          "flex items-center px-4 border-b border-[#E5E7EB] h-[64px]",
          isCollapsed ? "justify-center" : "justify-between"
        )}
      >
        {!isCollapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 flex items-center justify-center" aria-hidden="true">
              <LogoSVG fillColor="#000000" />
            </div>
            <span className="text-base font-medium tracking-tight text-[#000000]">
              ZenTask
            </span>
          </div>
        )}
        <SwissButton
          variant="outline"
          size="icon"
          ariaLabel={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onPress={() => setIsCollapsed(!isCollapsed)}
        >
          <MenuIcon className="h-4 w-4 text-[#000000]" />
        </SwissButton>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-auto p-3.5 space-y-3">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="tasks" className="w-full">
            <AccordionTrigger asChild>
              <div>
                <SwissButton
                  variant="outline"
                  active={currentPage === "Main"}
                  ariaLabel="Tasks navigation"
                  onPress={() => callHandleNavigation("Main")}
                  className="w-full flex items-center justify-center"
                >
                  <IconHome size={17} className="shrink-0" />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 text-left ml-2">Tasks</span>
                      <IconCaretDown size={15} />
                    </>
                  )}
                </SwissButton>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {!isCollapsed && (
                <ul className="mt-2 border-l border-[#E5E7EB] pl-3 space-y-1.5">
                  {categories.map((category) => {
                    const isSelected =
                      category.id === "all"
                        ? !filterActive || filterCategory === "all"
                        : filterActive && filterCategory === category.id;

                    return (
                      <li key={category.id}>
                        <SwissButton
                          variant="outline"
                          size="sm"
                          active={isSelected}
                          onPress={() => filterTasksbyCategory(category.id)}
                          className="w-full justify-start"
                        >
                          <span
                            className="w-2.5 h-0.5 shrink-0"
                            style={{
                              backgroundColor: isSelected
                                ? "#FFFFFF"
                                : category.rule,
                            }}
                            aria-hidden="true"
                          />
                          <span>{category.name}</span>
                        </SwissButton>
                      </li>
                    );
                  })}
                </ul>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <SwissButton
          variant="outline"
          active={currentPage === "Note"}
          ariaLabel="Notes navigation"
          onPress={() => callHandleNavigation("Note")}
          className="w-full flex items-center justify-center"
        >
          <IconNotes size={17} className="shrink-0" />
          {!isCollapsed && <span className="flex-1 text-left ml-2">Notes</span>}
        </SwissButton>
      </div>
    </aside>
  );
};
