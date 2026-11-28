import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import "./App.css";
import { User } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Login } from "./Pages/Login_Page/login";
import { Home } from "./Pages/Home/Home";
import { Welcome } from "./Pages/Welcome/Welcome";
import { store } from "./Store";
import { Layout } from "./components/Layout";
import { GetDetails } from "./Pages/Login_Page/Get_Details/GetDetails";

const WELCOME_SEEN_KEY = "zentask_welcome_seen";

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [hasSeenWelcome, setHasSeenWelcome] = useState<boolean>(() => {
    return localStorage.getItem(WELCOME_SEEN_KEY) === "true";
  });

  const handleCompleteWelcome = () => {
    localStorage.setItem(WELCOME_SEEN_KEY, "true");
    setHasSeenWelcome(true);
  };

  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (mounted) {
          setUser(sessionData.session?.user ?? null);
          if (sessionData.session?.user) {
            localStorage.setItem(WELCOME_SEEN_KEY, "true");
            setHasSeenWelcome(true);
          }
        }
      } catch (err) {
        console.warn("Session check skipped:", err);
      } finally {
        if (mounted) setAuthReady(true);
      }
    };

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        localStorage.setItem(WELCOME_SEEN_KEY, "true");
        setHasSeenWelcome(true);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!authReady) {
    return null;
  }

  return (
    <Provider store={store}>
      <Router basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route
            path="/welcome"
            element={<Welcome onComplete={handleCompleteWelcome} />}
          />
          <Route path="/login" element={<Login />} />
          <Route path="/get-details" element={<GetDetails />} />
          {!hasSeenWelcome && !user ? (
            <Route
              path="*"
              element={<Welcome onComplete={handleCompleteWelcome} />}
            />
          ) : (
            <Route path="/" element={<Layout />}>
              <Route index element={<Home user={user} />} />
            </Route>
          )}
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
