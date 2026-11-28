import {
  loadLocalTasksFromBrowserCache,
  setTasks,
} from "@/Slices/TodoSlice";
import {
  loadLocalNotesFromBrowserCache,
  setNotes,
} from "@/Slices/NoteSlice";
import { setUser } from "@/Slices/UserSlice";
import { supabase } from "@/supabaseClient";
import type { AuthUser } from "@/Interface/Types";
import { authApi, getStoredAuthRecord } from "@/lib/authApi";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LeftBar } from "../Leftbar/Leftbar";
import { Navbar } from "../Navbar/Navbar";
import { MainApp } from "./MainApp/MainApp";
import { NotePage } from "./MainApp/NotePage/NotePage";
import { Settings } from "../Settings/Settings";

export const Home = ({ user }: { user: AuthUser | null }) => {
  const [currentPage, setCurrentPage] = useState<string>("Main");
  const [filterActive, isFilterActive] = useState<boolean>(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    // Anonymous users work identically to signed-in users via browser cache & cookies
    // without cross-device cloud sync.
    if (!user || user.is_anonymous) {
      let active = true;
      Promise.all([
        loadLocalTasksFromBrowserCache(),
        loadLocalNotesFromBrowserCache(),
      ])
        .then(([cachedTasks, cachedNotes]) => {
          if (!active) return;
          dispatch(setTasks(cachedTasks));
          dispatch(setNotes(cachedNotes));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    const getTasks = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("Todo")
          .select()
          .eq("uid", user.id);
        if (error) {
          console.error("Error fetching tasks:", error);
        } else if (data) {
          dispatch(setTasks(data));
        }
      } finally {
        setLoading(false);
      }
    };

    const fetchNotes = async () => {
      const { data, error } = await supabase
        .from("Notes")
        .select()
        .eq("uuid", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching notes:", error);
        return;
      }

      if (data) {
        dispatch(setNotes(data));
      }
    };

    const fetchUserData = async () => {
      const cached = getStoredAuthRecord();
      if (cached?.profile) {
        dispatch(setUser(cached.profile));
        return;
      }

      try {
        const res = await authApi.getMe();
        if (!res.hasProfile || !res.profile) {
          navigate("/get-details");
          return;
        }
        dispatch(setUser(res.profile));
      } catch (err) {
        console.error("Error fetching user profile:", err);
      }
    };

    getTasks();
    fetchNotes();
    fetchUserData();
  }, [user, dispatch, navigate]);

  useEffect(() => {
    const mainApp = document.querySelector(".main-app");
    const notePage = document.querySelector(".note-page");

    switch (currentPage) {
      case "Main": {
        notePage?.classList.add("inactive");
        mainApp?.classList.remove("inactive");
        break;
      }
      case "Note": {
        notePage?.classList.remove("inactive");
        mainApp?.classList.add("inactive");
        break;
      }
      case "Profile": {
        mainApp?.classList.add("inactive");
        notePage?.classList.add("inactive");
        break;
      }
      default:
        notePage?.classList.add("inactive");
    }
  }, [currentPage]);

  return (
    <div className="App bg-background min-h-screen w-full flex flex-col sm:flex-row items-stretch">
      <div className="hidden sm:block shrink-0 z-150">
        <LeftBar
          setCurrentPage={setCurrentPage}
          isFilterActive={isFilterActive}
          filterActive={filterActive}
          setFilterCategory={setFilterCategory}
          filterCategory={filterCategory}
          currentPage={currentPage}
        />
      </div>

      <div className="in-app flex-1 min-w-0 flex flex-col min-h-screen">
        <div className="sticky z-100 top-0 w-full">
          <Navbar user={user} setCurrentPage={setCurrentPage} />
        </div>

        <main className="flex-1 w-full min-w-0 flex">
          {loading ? (
            <div className="w-full p-10 text-center text-sm text-muted-foreground">
              Loading workspace...
            </div>
          ) : currentPage === "Main" ? (
            <MainApp
              user={user}
              filterCategory={filterCategory}
              filterActive={filterActive}
            />
          ) : currentPage === "Note" ? (
            <NotePage />
          ) : currentPage === "Settings" ? (
            <Settings user={user} />
          ) : null}
        </main>
      </div>
    </div>
  );
};
