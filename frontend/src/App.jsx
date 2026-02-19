import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout";
import HomePage from "./HomePage";
import ExplorePage from "./ExplorePage";
import Wizard from "./Wizard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/wizard" element={<Wizard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
