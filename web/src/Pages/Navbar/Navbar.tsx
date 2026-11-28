import { supabase } from "@/supabaseClient";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import {
  IconFilter,
  IconHome,
  IconList,
  IconLogin,
  IconLogout,
  IconMenu2,
  IconNote,
  IconNotes,
  IconSearch,
  IconSparkles,
  IconUser,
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
import { ProfileView } from "../Profile/Profile";
import { getPriorityToken, NeuButton, NeuCard, neumorphicLight } from "@shared";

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
  const [openDDM, setOpenDDM] = useState(false);
  const navigate = useNavigate();
  const [profileOpened, setProfileOpened] = useState<boolean>(false);

  const handleLogOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Error logging out:", error.message);
    } else {
      setOpen(false);
      setOpenDDM(false);
      navigate("/");
    }
  };

  const callHandleNavigation = (page: string) => {
    handleNavigation({ page, setCurrentPage });
    setOpen(false);
  };

  const handleProfile = () => {
    setProfileOpened(true);
    setOpen(false);
    setOpenDDM(false);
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
      {profileOpened && (
        <ProfileView
          user={user}
          profileOpened={profileOpened}
          setProfileOpened={setProfileOpened}
        />
      )}

      <FloatingContainer
        clicked={clicked}
        setSelectedTask={setSelectedTask}
        setClicked={setClicked}
        selectedItem={selectedItem}
        selectedTask={selectedTask}
        note={note}
      />

      <header
        className="top-navbar flex flex-row justify-between sm:justify-end items-center h-[68px] px-4 sm:px-8 w-full z-50 sticky top-0 border-b border-[#CBD5E1]"
        style={{
          backgroundColor: neumorphicLight.bg,
          color: neumorphicLight.textPrimary,
        }}
      >
        {/* Mobile Brand Title */}
        <span className="sm:hidden font-extrabold text-lg text-[#0F172A]">
          ZenTask
        </span>

        {/* Unified High-Contrast Neumorphic Search Bar */}
        <div
          ref={searchWrapperRef}
          className="relative flex items-center w-full max-w-[230px] sm:max-w-[340px] mx-2 sm:mr-4"
        >
          <IconSearch
            size={16}
            className="absolute left-3.5 text-[#475569] pointer-events-none"
          />
          <Input
            placeholder="Search tasks & notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-16 h-10 text-xs sm:text-sm"
          />
          <div className="absolute right-2.5 flex items-center gap-1.5">
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="p-1 rounded-md text-[#475569] hover:text-[#0F172A]"
                aria-label="Clear search"
              >
                <IconX size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              className={`p-1 rounded-md transition-colors ${
                onlyTasks || onlyNotes
                  ? "text-[#0F766E] bg-[#CCFBF1]"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
              aria-label="Filter search"
            >
              <IconFilter size={15} />
            </button>
          </div>

          {/* Search Scope Filter Popover */}
          {filterOpen && (
            <NeuCard
              variant="raised"
              className="absolute top-12 right-0 z-50 p-2.5 flex items-center gap-2"
            >
              <NeuButton
                variant="neu"
                size="sm"
                active={onlyTasks}
                onPress={() => {
                  setOnlyTasks((v) => !v);
                  setOnlyNotes(false);
                }}
              >
                Tasks
              </NeuButton>
              <NeuButton
                variant="neu"
                size="sm"
                active={onlyNotes}
                onPress={() => {
                  setOnlyNotes((v) => !v);
                  setOnlyTasks(false);
                }}
              >
                Notes
              </NeuButton>
            </NeuCard>
          )}

          {/* Search Results Dropdown */}
          {searchQuery.trim().length > 0 && (
            <NeuCard
              variant="raised"
              className="absolute top-12 left-0 right-0 z-50 p-2 max-h-[360px] overflow-y-auto space-y-1"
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
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#DCE4EE] flex items-center gap-2.5 transition-colors"
                    style={{ borderLeft: `4px solid ${pToken.accent}` }}
                  >
                    <IconList size={15} className="text-[#334155] shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-[#0F172A] truncate">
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
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#DCE4EE] flex items-center gap-2.5 transition-colors"
                >
                  <IconNote size={15} className="text-[#0F766E] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[#0F172A] truncate">
                    {n.Title || "Untitled Note"}
                  </span>
                </button>
              ))}

              {filteredTasks.length === 0 && filteredNotes.length === 0 && (
                <div className="text-center text-xs font-medium text-[#475569] py-3">
                  No matching tasks or notes.
                </div>
              )}
            </NeuCard>
          )}
        </div>

        {/* Desktop Actions */}
        <div className="hidden sm:flex items-center gap-3">
          {!user && (
            <NeuButton
              variant="neu"
              size="sm"
              onPress={() => navigate("/login")}
            >
              <IconLogin size={15} />
              <span>Sign In</span>
            </NeuButton>
          )}

          <DropdownMenu open={openDDM} onOpenChange={setOpenDDM}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="neu-sm w-10 h-10 rounded-full p-0.5 flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
                aria-label="Account and workspace menu"
              >
                <Avatar className="w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-[#CCFBF1]">
                  {user?.user_metadata?.avatar_url ? (
                    <AvatarImage
                      className="rounded-full object-cover w-full h-full"
                      src={user.user_metadata.avatar_url}
                      alt="User avatar"
                    />
                  ) : null}
                  <AvatarFallback className="text-xs font-extrabold text-[#115E59]">
                    ZT
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="z-50 min-w-[200px]"
            >
              <NeuCard variant="raised" className="p-3 flex flex-col gap-2">
                <NeuButton
                  variant="neu"
                  size="sm"
                  className="w-full justify-start"
                  onPress={handleProfile}
                >
                  <IconUser size={15} />
                  <span>Settings &amp; AI Key</span>
                </NeuButton>

                <NeuButton
                  variant="neu"
                  size="sm"
                  className="w-full justify-start"
                  onPress={() => {
                    setOpenDDM(false);
                    navigate("/welcome");
                  }}
                >
                  <IconSparkles size={15} className="text-[#4F46E5]" />
                  <span>Welcome Tour</span>
                </NeuButton>

                <DropdownMenuSeparator className="h-px bg-[#CBD5E1] my-0.5" />

                {user ? (
                  <NeuButton
                    variant="danger"
                    size="sm"
                    className="w-full"
                    onPress={handleLogOut}
                  >
                    <IconLogout size={15} />
                    <span>Log out</span>
                  </NeuButton>
                ) : (
                  <NeuButton
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onPress={() => {
                      setOpenDDM(false);
                      navigate("/login");
                    }}
                  >
                    <IconLogin size={15} />
                    <span>Sign In</span>
                  </NeuButton>
                )}
              </NeuCard>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Mobile Drawer Menu */}
        <div className="sm:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <NeuButton variant="neu" size="icon">
                <IconMenu2 size={20} className="text-[#0F172A]" />
              </NeuButton>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="z-400 w-[260px] border-l border-[#CBD5E1] p-5"
              style={{ backgroundColor: neumorphicLight.bg }}
            >
              <SheetHeader className="h-full flex flex-col justify-between pb-4">
                <div className="space-y-4">
                  <SheetTitle className="text-[#0F172A] text-lg font-extrabold text-left">
                    ZenTask Menu
                  </SheetTitle>

                  <div className="flex flex-col gap-3">
                    <NeuButton
                      variant="neu"
                      className="w-full justify-start"
                      onPress={() => callHandleNavigation("Main")}
                    >
                      <IconHome size={18} />
                      <span>Tasks</span>
                    </NeuButton>

                    <NeuButton
                      variant="neu"
                      className="w-full justify-start"
                      onPress={() => callHandleNavigation("Note")}
                    >
                      <IconNotes size={18} />
                      <span>Notes</span>
                    </NeuButton>

                    <NeuButton
                      variant="neu"
                      className="w-full justify-start"
                      onPress={() => {
                        setOpen(false);
                        navigate("/welcome");
                      }}
                    >
                      <IconSparkles size={18} className="text-[#4F46E5]" />
                      <span>Welcome Tour</span>
                    </NeuButton>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4 border-t border-[#CBD5E1]">
                  <NeuButton
                    variant="neu"
                    className="w-full justify-start"
                    onPress={handleProfile}
                  >
                    <IconUser size={18} />
                    <span>Settings &amp; AI Key</span>
                  </NeuButton>

                  {user ? (
                    <NeuButton
                      variant="danger"
                      className="w-full"
                      onPress={handleLogOut}
                    >
                      <IconLogout size={18} />
                      <span>Log out</span>
                    </NeuButton>
                  ) : (
                    <NeuButton
                      variant="primary"
                      className="w-full"
                      onPress={() => {
                        setOpen(false);
                        navigate("/login");
                      }}
                    >
                      <IconLogin size={18} />
                      <span>Sign In (Optional)</span>
                    </NeuButton>
                  )}
                </div>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </>
  );
};
