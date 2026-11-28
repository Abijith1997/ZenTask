import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import "./App.css";
import type { AuthUser } from "./Interface/Types";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Login } from "./Pages/Login_Page/login";
import { AuthCallback } from "./Pages/Login_Page/AuthCallback";
import { Home } from "./Pages/Home/Home";
import { Welcome } from "./Pages/Welcome/Welcome";
import { store } from "./Store";
import { Layout } from "./components/Layout";
import { GetDetails } from "./Pages/Login_Page/Get_Details/GetDetails";
import { authApi, getStoredUser, subscribeAuthChange } from "./lib/authApi";
import { getBrowserCookie, setBrowserCookie } from "./lib/browserCache";

const WELCOME_SEEN_KEY = "zentask_welcome_seen";

function App() {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
  const [authReady, setAuthReady] = useState(false);
  const [hasSeenWelcome, setHasSeenWelcome] = useState<boolean>(() => {
    return (
      localStorage.getItem(WELCOME_SEEN_KEY) === "true" ||
      getBrowserCookie(WELCOME_SEEN_KEY) === "true"
    );
  });

  const handleCompleteWelcome = () => {
    localStorage.setItem(WELCOME_SEEN_KEY, "true");
    setBrowserCookie(WELCOME_SEEN_KEY, "true");
    setHasSeenWelcome(true);
  };

  useEffect(() => {
    let mounted = true;

    const unsubscribe = subscribeAuthChange((nextUser) => {
      setUser(nextUser);
      if (nextUser && !nextUser.is_anonymous) {
        localStorage.setItem(WELCOME_SEEN_KEY, "true");
        setBrowserCookie(WELCOME_SEEN_KEY, "true");
        setHasSeenWelcome(true);
      }
    });

    authApi
      .initSession()
      .then((verifiedUser) => {
        if (mounted && verifiedUser && !verifiedUser.is_anonymous) {
          localStorage.setItem(WELCOME_SEEN_KEY, "true");
          setBrowserCookie(WELCOME_SEEN_KEY, "true");
          setHasSeenWelcome(true);
        }
      })
      .finally(() => {
        if (mounted) setAuthReady(true);
      });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  if (!authReady) {
    return null;
  }

  const isCloudSignedIn = Boolean(user && !user.is_anonymous);

  return (
    <Provider store={store}>
      <Router basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route
            path="/welcome"
            element={<Welcome onComplete={handleCompleteWelcome} />}
          />
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/get-details" element={<GetDetails />} />
          {!hasSeenWelcome && !isCloudSignedIn ? (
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
