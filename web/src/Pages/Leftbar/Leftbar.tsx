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
  IconListCheck,
  IconNotes,
  IconSettings,
} from "@tabler/icons-react";
import { handleNavigation } from "../Functions/Functions";
import { ReactNode, useState } from "react";
import { LeftBarProps } from "@/Interface/Types";
import { LogoSVG } from "@/SVG/SVGs";
import { SwissButton, swissPalette, tagTokens } from "@shared";

interface NavHoverItemProps {
  label: string;
  isCollapsed: boolean;
  children: ReactNode;
}

const NavHoverItem = ({ label, isCollapsed, children }: NavHoverItemProps) => {
  if (!isCollapsed) {
    return <>{children}</>;
  }

  return (
    <div className="relative group flex items-center justify-center w-full">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 z-[300] whitespace-nowrap bg-[#000000] text-[#FFFFFF] px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] border border-[#000000]"
      >
        {label}
      </span>
    </div>
  );
};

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
      setCurrentPage("Tasks");
      return;
    }
    if (category === filterCategory && filterActive) {
      isFilterActive(false);
      setFilterCategory("all");
    } else {
      isFilterActive(true);
      setFilterCategory(category);
      setCurrentPage("Tasks");
    }
  };

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        "sticky top-0 h-screen shrink-0 bg-[#FFFFFF] text-[#000000] border-r border-[#E5E7EB] transition-[width] duration-200 ease-in-out flex flex-col",
        isCollapsed ? "w-[80px] overflow-visible" : "w-[256px]"
      )}
    >
      {/* Brand Logo Header — Logo only (brand name lives in top Navbar) */}
      <div
        className={cn(
          "flex items-center px-4 border-b border-[#E5E7EB] h-[64px] shrink-0",
          isCollapsed ? "justify-center" : "justify-start"
        )}
      >
        <NavHoverItem label="Home" isCollapsed={isCollapsed}>
          <button
            type="button"
            aria-label="Go to Home"
            onClick={() => callHandleNavigation("Home")}
            className={cn(
              "flex items-center focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px]",
              isCollapsed ? "justify-center" : "justify-start"
            )}
          >
            <div
              className="w-7 h-7 flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <LogoSVG fillColor="#000000" />
            </div>
          </button>
        </NavHoverItem>
      </div>

      {/* Primary Navigation Links: Home, Tasks, Notes */}
      <div
        className={cn(
          "flex-1 p-3.5 space-y-3",
          isCollapsed ? "overflow-visible" : "overflow-y-auto"
        )}
      >
        {/* 1. Home Screen */}
        <NavHoverItem label="Home" isCollapsed={isCollapsed}>
          <SwissButton
            variant="outline"
            active={currentPage === "Home" || currentPage === "Main"}
            ariaLabel="Home"
            onPress={() => callHandleNavigation("Home")}
            className={cn(
              "w-full flex items-center",
              isCollapsed ? "justify-center px-0" : "justify-start"
            )}
          >
            <IconHome size={17} className="shrink-0" />
            {!isCollapsed && (
              <span className="flex-1 text-left ml-2">Home</span>
            )}
          </SwissButton>
        </NavHoverItem>

        {/* 2. Tasks Only Screen */}
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="tasks" className="w-full">
            <AccordionTrigger asChild>
              <div>
                <NavHoverItem label="Tasks" isCollapsed={isCollapsed}>
                  <SwissButton
                    variant="outline"
                    active={currentPage === "Tasks"}
                    ariaLabel="Tasks"
                    onPress={() => callHandleNavigation("Tasks")}
                    className={cn(
                      "w-full flex items-center",
                      isCollapsed ? "justify-center px-0" : "justify-start"
                    )}
                  >
                    <IconListCheck size={17} className="shrink-0" />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left ml-2">Tasks</span>
                        <IconCaretDown size={15} />
                      </>
                    )}
                  </SwissButton>
                </NavHoverItem>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {!isCollapsed && (
                <ul className="mt-2 border-l border-[#E5E7EB] pl-3 space-y-1.5">
                  {categories.map((category) => {
                    const isSelected =
                      currentPage === "Tasks" &&
                      (category.id === "all"
                        ? !filterActive || filterCategory === "all"
                        : filterActive && filterCategory === category.id);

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

        {/* 3. Notes Only Screen */}
        <NavHoverItem label="Notes" isCollapsed={isCollapsed}>
          <SwissButton
            variant="outline"
            active={currentPage === "Note"}
            ariaLabel="Notes"
            onPress={() => callHandleNavigation("Note")}
            className={cn(
              "w-full flex items-center",
              isCollapsed ? "justify-center px-0" : "justify-start"
            )}
          >
            <IconNotes size={17} className="shrink-0" />
            {!isCollapsed && (
              <span className="flex-1 text-left ml-2">Notes</span>
            )}
          </SwissButton>
        </NavHoverItem>
      </div>

      {/* Bottom Controls: Settings above Expand / Collapse Chevron */}
      <div className="border-t border-[#E5E7EB] p-3.5 shrink-0 flex flex-col gap-2.5">
        <NavHoverItem label="Settings" isCollapsed={isCollapsed}>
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
        </NavHoverItem>

        <div
          className={cn(
            "flex items-center pt-1",
            isCollapsed ? "justify-center" : "justify-end"
          )}
        >
          <NavHoverItem label="Expand Sidebar" isCollapsed={isCollapsed}>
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
          </NavHoverItem>
        </div>
      </div>
    </aside>
  );
};
