import { loadLocalTasks, setTasks } from "@/Slices/TodoSlice";
import { loadLocalNotes, setNotes } from "@/Slices/NoteSlice";
import { setUser } from "@/Slices/UserSlice";
import { supabase } from "@/supabaseClient";
import { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LeftBar } from "../Leftbar/Leftbar";
import { Navbar } from "../Navbar/Navbar";
import { MainApp } from "./MainApp/MainApp";
import { NotePage } from "./MainApp/NotePage/NotePage";

export const Home = ({ user }: { user: User | null }) => {
  const [currentPage, setCurrentPage] = useState<string>("Main");
  const [filterActive, isFilterActive] = useState<boolean>(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      dispatch(setTasks(loadLocalTasks()));
      dispatch(setNotes(loadLocalNotes()));
      setLoading(false);
      return;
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
      const { data, error } = await supabase
        .from("Users")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching user:", error);
        return;
      }

      if (!data) {
        navigate("/get-details");
        return;
      }

      dispatch(setUser(data));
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
    <div className="App bg-background min-h-screen flex items-start justify-start min-w-screen flex-col relative">
      <div className="in-app w-full">
        <div className="hidden sm:block fixed z-150">
          <LeftBar
            setCurrentPage={setCurrentPage}
            isFilterActive={isFilterActive}
            filterActive={filterActive}
            setFilterCategory={setFilterCategory}
            filterCategory={filterCategory}
            currentPage={currentPage}
          />
        </div>
        <div className="sticky z-100 top-0 p-[0.1rem]">
          <Navbar user={user} setCurrentPage={setCurrentPage} />
        </div>

        <div className="flex z-50 h-full">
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
          ) : null}
        </div>
      </div>
    </div>
  );
};
