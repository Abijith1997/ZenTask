"use client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@radix-ui/react-accordion";
import { cn } from "@/lib/utils";
import {
  IconCaretDown,
  IconChevronLeft,
  IconChevronRight,
  IconHome,
  IconNotes,
  IconSettings,
} from "@tabler/icons-react";
import { handleNavigation } from "../Functions/Functions";
import { useState } from "react";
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
        "sticky top-0 h-screen shrink-0 bg-[#FFFFFF] text-[#000000] border-r border-[#E5E7EB] transition-[width] duration-200 ease-in-out flex flex-col",
        isCollapsed ? "w-[80px]" : "w-[256px]"
      )}
    >
      {/* Brand Header — Always displays Logo, no top hamburger icon */}
      <div
        className={cn(
          "flex items-center px-4 border-b border-[#E5E7EB] h-[64px] shrink-0",
          isCollapsed ? "justify-center" : "justify-start gap-2.5"
        )}
      >
        <div
          className="w-7 h-7 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <LogoSVG fillColor="#000000" />
        </div>
        {!isCollapsed && (
          <span className="text-base font-medium tracking-tight text-[#000000] truncate">
            ZenTask
          </span>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="tasks" className="w-full">
            <AccordionTrigger asChild>
              <div>
                <SwissButton
                  variant="outline"
                  active={currentPage === "Main"}
                  ariaLabel="Tasks navigation"
                  onPress={() => callHandleNavigation("Main")}
                  className={cn(
                    "w-full flex items-center",
                    isCollapsed ? "justify-center px-0" : "justify-start"
                  )}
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
          className={cn(
            "w-full flex items-center",
            isCollapsed ? "justify-center px-0" : "justify-start"
          )}
        >
          <IconNotes size={17} className="shrink-0" />
          {!isCollapsed && <span className="flex-1 text-left ml-2">Notes</span>}
        </SwissButton>
      </div>

      {/* Bottom Controls: Settings above Expand / Collapse Chevron */}
      <div className="border-t border-[#E5E7EB] p-3.5 shrink-0 flex flex-col gap-2.5">
        <SwissButton
          variant="outline"
          active={currentPage === "Settings"}
          ariaLabel="Settings"
          onPress={() => callHandleNavigation("Settings")}
          className={cn(
            "w-full flex items-center",
            isCollapsed ? "justify-center px-0" : "justify-start"
          )}
        >
          <IconSettings size={17} className="shrink-0" />
          {!isCollapsed && (
            <span className="flex-1 text-left ml-2">Settings</span>
          )}
        </SwissButton>

        <div
          className={cn(
            "flex items-center pt-1",
            isCollapsed ? "justify-center" : "justify-end"
          )}
        >
          <SwissButton
            variant="outline"
            size="icon"
            ariaLabel={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            onPress={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? (
              <IconChevronRight size={17} stroke={2} />
            ) : (
              <IconChevronLeft size={17} stroke={2} />
            )}
          </SwissButton>
        </div>
      </div>
    </aside>
  );
};
