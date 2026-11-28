import { authApi } from "@/lib/authApi";
import { useNavigate } from "react-router-dom";
import {
  IconFilter,
  IconHome,
  IconList,
  IconListCheck,
  IconLogin,
  IconLogout,
  IconMenu2,
  IconNote,
  IconNotes,
  IconSearch,
  IconSettings,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { handleNavigation } from "../Functions/Functions";
import { useEffect, useRef, useState } from "react";
import { NavbarProps, Note, Task } from "@/Interface/Types";
import { Input } from "@/components/ui/input";
import { useSelector } from "react-redux";
import { RootState } from "@/Store";
import { FloatingContainer } from "../Home/MainApp/CreateNew/Floating";
import { getPriorityToken, SwissButton, SwissCard } from "@shared";

export const Navbar = ({ user, setCurrentPage }: NavbarProps) => {
  const [clicked, setClicked] = useState(false);
  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | undefined>(undefined);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const tasks = useSelector((state: RootState) => state.todo.tasks);
  const notes = useSelector((state: RootState) => state.note.notes);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [onlyNotes, setOnlyNotes] = useState<boolean>(false);
  const [onlyTasks, setOnlyTasks] = useState<boolean>(false);
  const [note, setNote] = useState<Note | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogOut = async () => {
    await authApi.signOut();
    setOpen(false);
    navigate("/");
  };

  const callHandleNavigation = (page: string) => {
    handleNavigation({ page, setCurrentPage });
    setOpen(false);
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredTasks([]);
      setFilteredNotes([]);
      return;
    }

    const q = searchQuery.toLowerCase();
    const matchedTasks = onlyNotes
      ? []
      : tasks.filter(
          (t) =>
            t.Title.toLowerCase().includes(q) ||
            t.description?.toLowerCase().includes(q)
        );
    const matchedNotes = onlyTasks
      ? []
      : notes.filter(
          (n) =>
            n.Title.toLowerCase().includes(q) ||
            n.Content?.toLowerCase().includes(q)
        );

    setFilteredTasks(matchedTasks);
    setFilteredNotes(matchedNotes);
  }, [searchQuery, tasks, notes, onlyNotes, onlyTasks]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(event.target as Node)
      ) {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const clearSearch = () => {
    setSearchQuery("");
    setFilteredTasks([]);
    setFilteredNotes([]);
    setFilterOpen(false);
  };

  return (
    <>
      <FloatingContainer
        clicked={clicked}
        setSelectedTask={setSelectedTask}
        setClicked={setClicked}
        selectedItem={selectedItem}
        selectedTask={selectedTask}
        note={note}
      />

      <header className="top-navbar flex flex-row justify-between items-center gap-4 h-[64px] px-4 sm:px-6 w-full z-50 sticky top-0 bg-[#FFFFFF] text-[#000000] border-b border-[#E5E7EB]">
        {/* Always-Visible Brand Name right after Sidebar */}
        <button
          type="button"
          onClick={() => callHandleNavigation("Home")}
          className="font-medium text-base sm:text-lg tracking-tight text-[#000000] shrink-0 focus-visible:outline-2 focus-visible:outline-[#000000] focus-visible:outline-offset-[3px]"
        >
          ZenTask
        </button>

        {/* Right Controls: Search + Actions */}
        <div className="flex items-center justify-end gap-2 sm:gap-3 flex-1 min-w-0">
          {/* Swiss Search Bar */}
          <div
            ref={searchWrapperRef}
            className="relative flex items-center w-full max-w-[230px] sm:max-w-[340px]"
          >
          <IconSearch
            size={15}
            className="absolute left-3.5 text-[#4B5563] pointer-events-none"
            aria-hidden="true"
          />
          <Input
            aria-label="Search tasks and notes"
            placeholder="Search tasks & notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-16 h-9 text-xs sm:text-sm"
          />
          <div className="absolute right-2 flex items-center gap-1">
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="p-1 text-[#000000] hover:bg-[#F5F1E8] transition-colors duration-200"
                aria-label="Clear search"
              >
                <IconX size={15} stroke={2} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              className={`p-1 border transition-colors duration-200 ${
                onlyTasks || onlyNotes
                  ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                  : "border-transparent text-[#000000] hover:bg-[#F5F1E8] hover:border-[#000000]"
              }`}
              aria-label="Filter search results"
            >
              <IconFilter size={15} />
            </button>
          </div>

          {/* Search Scope Filter Popover */}
          {filterOpen && (
            <SwissCard
              variant="overlay"
              className="absolute top-11 right-0 z-50 p-3 flex items-center gap-2"
            >
              <SwissButton
                variant="outline"
                size="sm"
                active={onlyTasks}
                onPress={() => {
                  setOnlyTasks((v) => !v);
                  setOnlyNotes(false);
                }}
              >
                Tasks
              </SwissButton>
              <SwissButton
                variant="outline"
                size="sm"
                active={onlyNotes}
                onPress={() => {
                  setOnlyNotes((v) => !v);
                  setOnlyTasks(false);
                }}
              >
                Notes
              </SwissButton>
            </SwissCard>
          )}

          {/* Search Results Dropdown */}
          {searchQuery.trim().length > 0 && (
            <SwissCard
              variant="overlay"
              className="absolute top-11 left-0 right-0 z-50 p-2 max-h-[360px] overflow-y-auto divide-y divide-[#E5E7EB]"
            >
              {filteredTasks.map((t) => {
                const pToken = getPriorityToken(t.Priority);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedItem("newTask");
                      setSelectedTask(t);
                      setClicked(true);
                      clearSearch();
                    }}
                    className="w-full text-left px-3 py-2.5 hover:bg-[#F5F1E8] flex items-center gap-2.5 transition-colors duration-200"
                    style={{ borderLeft: `2px solid ${pToken.ruleColor}` }}
                  >
                    <IconList size={14} className="text-[#4B5563] shrink-0" />
                    <span className="text-xs sm:text-sm text-[#000000] truncate">
                      {t.Title}
                    </span>
                  </button>
                );
              })}

              {filteredNotes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setSelectedItem("newNote");
                    setNote(n);
                    setClicked(true);
                    clearSearch();
                  }}
                  className="w-full text-left px-3 py-2.5 hover:bg-[#F5F1E8] flex items-center gap-2.5 transition-colors duration-200"
                >
                  <IconNote size={14} className="text-[#000000] shrink-0" />
                  <span className="text-xs sm:text-sm text-[#000000] truncate">
                    {n.Title || "Untitled Note"}
                  </span>
                </button>
              ))}

              {filteredTasks.length === 0 && filteredNotes.length === 0 && (
                <div className="text-center text-xs text-[#4B5563] py-3">
                  No matching tasks or notes.
                </div>
              )}
            </SwissCard>
          )}
        </div>

        {/* Desktop Actions */}
        <div className="hidden sm:flex items-center gap-3">
          {(!user || user.is_anonymous) && (
            <SwissButton
              variant="outline"
              size="sm"
              onPress={() => navigate("/login")}
            >
              <IconLogin size={14} />
              <span>Sign In</span>
            </SwissButton>
          )}
        </div>

        {/* Mobile Drawer Menu */}
        <div className="sm:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <SwissButton
                variant="outline"
                size="icon"
                ariaLabel="Open mobile navigation menu"
              >
                <IconMenu2 size={18} className="text-[#000000]" />
              </SwissButton>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="z-400 w-[260px] bg-[#FFFFFF] border-l border-[#000000] p-6"
            >
              <SheetHeader className="h-full flex flex-col justify-between pb-4">
                <div className="space-y-5">
                  <SheetTitle className="text-[#000000] text-lg font-light uppercase tracking-[0.08em] text-left border-b border-[#E5E7EB] pb-3">
                    Menu
                  </SheetTitle>

                  <div className="flex flex-col gap-2.5">
                    <SwissButton
                      variant="outline"
                      className="w-full justify-start"
                      onPress={() => callHandleNavigation("Home")}
                    >
                      <IconHome size={16} />
                      <span>Home</span>
                    </SwissButton>

                    <SwissButton
                      variant="outline"
                      className="w-full justify-start"
                      onPress={() => callHandleNavigation("Tasks")}
                    >
                      <IconListCheck size={16} />
                      <span>Tasks</span>
                    </SwissButton>

                    <SwissButton
                      variant="outline"
                      className="w-full justify-start"
                      onPress={() => callHandleNavigation("Note")}
                    >
                      <IconNotes size={16} />
                      <span>Notes</span>
                    </SwissButton>

                    <SwissButton
                      variant="outline"
                      className="w-full justify-start"
                      onPress={() => {
                        setOpen(false);
                        navigate("/welcome");
                      }}
                    >
                      <IconSparkles size={16} />
                      <span>Welcome Tour</span>
                    </SwissButton>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-4 border-t border-[#E5E7EB]">
                  <SwissButton
                    variant="outline"
                    className="w-full justify-start"
                    onPress={() => callHandleNavigation("Settings")}
                  >
                    <IconSettings size={16} />
                    <span>Settings</span>
                  </SwissButton>

                  {user && !user.is_anonymous ? (
                    <SwissButton
                      variant="primary"
                      className="w-full"
                      onPress={handleLogOut}
                    >
                      <IconLogout size={16} />
                      <span>Log Out</span>
                    </SwissButton>
                  ) : (
                    <SwissButton
                      variant="primary"
                      className="w-full"
                      onPress={() => {
                        setOpen(false);
                        navigate("/login");
                      }}
                    >
                      <IconLogin size={16} />
                      <span>Sign In</span>
                    </SwissButton>
                  )}
                </div>
              </SheetHeader>
            </SheetContent>
          </Sheet>
          </div>
        </div>
      </header>
    </>
  );
};
