import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Player from "./Player";

const Display = () => {
  return (
    <div className="app-shell">
      <div className="app-main-row">
        <Sidebar />
        <main className="app-content">
          <Navbar />
          <div className="app-scroll">
            <Outlet />
          </div>
        </main>
      </div>
      <Player />
    </div>
  );
};

export default Display;
