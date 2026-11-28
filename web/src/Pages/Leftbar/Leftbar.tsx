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
import { NeuButton, NeuCard, neumorphicLight, tagTokens } from "@shared";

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
    { id: "all", name: "All Tasks", dot: neumorphicLight.primary },
    { id: "personal", name: tagTokens.personal.label, dot: tagTokens.personal.dot },
    { id: "work", name: tagTokens.work.label, dot: tagTokens.work.dot },
    { id: "idea", name: tagTokens.idea.label, dot: tagTokens.idea.dot },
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
    <div
      className={cn(
        "h-screen border-r border-[#CBD5E1] transition-all duration-300 flex flex-col",
        isCollapsed ? "w-[84px]" : "w-[260px]"
      )}
      style={{
        backgroundColor: neumorphicLight.bg,
        color: neumorphicLight.textPrimary,
      }}
    >
      {/* Brand Header */}
      <div
        className={cn(
          "flex items-center p-4 border-b border-[#CBD5E1] h-[68px]",
          isCollapsed ? "justify-center" : "justify-between"
        )}
      >
        {!isCollapsed && (
          <div className="flex items-center gap-2.5">
            <NeuCard variant="sm" className="w-8 h-8 p-1.5 flex items-center justify-center rounded-xl">
              <LogoSVG fillColor={neumorphicLight.primary} />
            </NeuCard>
            <h2 className="font-extrabold text-lg text-[#0F172A]">ZenTask</h2>
          </div>
        )}
        <NeuButton
          variant="neu"
          size="icon"
          onPress={() => setIsCollapsed(!isCollapsed)}
        >
          <MenuIcon className="h-4 w-4 text-[#0F172A]" />
        </NeuButton>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-auto p-3.5 space-y-4">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="tasks" className="w-full">
            <AccordionTrigger asChild>
              <div>
                <NeuButton
                  variant="neu"
                  active={currentPage === "Main"}
                  onPress={() => callHandleNavigation("Main")}
                  className="w-full flex items-center justify-center"
                >
                  <IconHome size={18} className="shrink-0" />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 text-left ml-2">Tasks</span>
                      <IconCaretDown size={16} />
                    </>
                  )}
                </NeuButton>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              {!isCollapsed && (
                <ul className="mt-3 space-y-2 pl-2">
                  {categories.map((category) => {
                    const isSelected =
                      category.id === "all"
                        ? !filterActive || filterCategory === "all"
                        : filterActive && filterCategory === category.id;

                    return (
                      <li key={category.id}>
                        <NeuButton
                          variant="neu"
                          size="sm"
                          active={isSelected}
                          onPress={() => filterTasksbyCategory(category.id)}
                          className="w-full justify-start px-3"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: category.dot }}
                          />
                          <span>{category.name}</span>
                        </NeuButton>
                      </li>
                    );
                  })}
                </ul>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <NeuButton
          variant="neu"
          active={currentPage === "Note"}
          onPress={() => callHandleNavigation("Note")}
          className="w-full flex items-center justify-center"
        >
          <IconNotes size={18} className="shrink-0" />
          {!isCollapsed && <span className="flex-1 text-left ml-2">Notes</span>}
        </NeuButton>
      </div>
    </div>
  );
};
