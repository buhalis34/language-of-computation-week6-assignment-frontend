import { useState } from "react";
import BooksPage from "./pages/BooksPage.jsx";
import MembersPage from "./pages/MembersPage.jsx";
import LoansPage from "./pages/LoansPage.jsx";

const TABS = [
  { id: "books", label: "Books" },
  { id: "members", label: "Members" },
  { id: "loans", label: "Loans" },
];

export default function App() {
  const [tab, setTab] = useState("books");

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <img src="/favicon.svg" alt="" width="28" height="28" />
            <span>City Library</span>
          </div>
          <nav className="tabs">
            {TABS.map((item) => (
              <button
                key={item.id}
                className={tab === item.id ? "tab active" : "tab"}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="container">
        {tab === "books" && <BooksPage />}
        {tab === "members" && <MembersPage />}
        {tab === "loans" && <LoansPage />}
      </main>
    </>
  );
}
