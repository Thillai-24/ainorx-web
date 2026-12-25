
import { useEffect, useState } from "react";
import logo from "./assets/ainorx-logo.png";

import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import { LangProvider } from "./context/LangContext";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Products from "./pages/Products";
import Intelligence from "./pages/Intelligence";
import Article from "./pages/Article";
import Research from "./pages/Research";
import Careers from "./pages/Careers";
import Contact from "./pages/Contact";

// Splash Screen
function Splash() {
  const [o, setO] = useState(false);
  const [g, setG] = useState(false);

  useEffect(() => {
    const a = setTimeout(() => setO(true), 2000);
    const b = setTimeout(() => setG(true), 2700);

    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  return g ? null : (
    <div className={"splash" + (o ? " out" : "")}>
      <img src={logo} alt="AINORX" />
      <i />
    </div>
  );
}

// Scroll to top when route changes
function ScrollTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    // No cleanup required
  }, [pathname]);

  return null;
}

// Main App
export default function App() {
  return (
    <LangProvider>
      <BrowserRouter>
        <Splash />

        <i className="orb1" />
        <i className="orb2" />

        <ScrollTop />

        <Navbar />

        <main className="w fade">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/products" element={<Products />} />
            <Route path="/intelligence" element={<Intelligence />} />
            <Route
              path="/intelligence/:slug"
              element={<Article />}
            />
            <Route path="/research" element={<Research />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </main>

        <Footer />
      </BrowserRouter>
    </LangProvider>
  );
}
