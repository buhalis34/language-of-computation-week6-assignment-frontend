import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";

const PAGE_SIZE = 20;

export default function BooksPage() {
  // What the user is typing in the search box
  const [searchText, setSearchText] = useState("");
  // The filters actually sent to the backend
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState("id");
  const [offset, setOffset] = useState(0);

  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load books again whenever a filter or the page changes
  useEffect(() => {
    let ignore = false; // set to true if the filters change before the answer arrives

    async function loadBooks() {
      const params = new URLSearchParams({ sort, limit: PAGE_SIZE, offset });
      if (search) params.set("search", search);
      if (availability === "available") params.set("available", "true");
      if (availability === "checked-out") params.set("available", "false");

      setLoading(true);
      setError("");
      try {
        const data = await apiRequest(`/books?${params}`);
        if (!ignore) {
          setBooks(data.items);
          setTotal(data.total);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadBooks();
    return () => {
      ignore = true;
    };
  }, [search, availability, sort, offset]);

  function handleSearch(event) {
    event.preventDefault();
    setSearch(searchText.trim());
    setOffset(0);
  }

  function clearSearch() {
    setSearchText("");
    setSearch("");
    setOffset(0);
  }

  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <h1>Books</h1>
      <p className="subtitle">Browse and search the library's collection.</p>

      <form className="card toolbar" onSubmit={handleSearch}>
        <label style={{ flex: 3 }}>
          Search by title or author
          <input
            type="search"
            placeholder="e.g. Harry Potter or Tolkien"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </label>
        <label>
          Availability
          <select
            value={availability}
            onChange={(event) => {
              setAvailability(event.target.value);
              setOffset(0);
            }}
          >
            <option value="all">All books</option>
            <option value="available">Available</option>
            <option value="checked-out">Checked out</option>
          </select>
        </label>
        <label>
          Sort by
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setOffset(0);
            }}
          >
            <option value="id">Popularity</option>
            <option value="title">Title</option>
            <option value="rating">Rating</option>
            <option value="year">Newest</option>
          </select>
        </label>
        <button className="button" type="submit">
          Search
        </button>
        {search && (
          <button className="button secondary" type="button" onClick={clearSearch}>
            Clear
          </button>
        )}
      </form>

      {error && <p className="message error">{error}</p>}

      {!error && (
        <p className="muted">
          {loading
            ? "Loading books…"
            : `${total.toLocaleString()} book${total === 1 ? "" : "s"} found`}
        </p>
      )}

      <div className="book-grid">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {total > PAGE_SIZE && (
        <div className="pagination">
          <button
            className="button secondary"
            disabled={offset === 0 || loading}
            onClick={() => setOffset(offset - PAGE_SIZE)}
          >
            ← Previous
          </button>
          <span className="muted">
            Page {page} of {totalPages}
          </span>
          <button
            className="button secondary"
            disabled={page >= totalPages || loading}
            onClick={() => setOffset(offset + PAGE_SIZE)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

// Some classics have negative years in the data, e.g. -750 means 750 BC
function formatYear(year) {
  return year < 0 ? `${-year} BC` : year;
}

function BookCard({ book }) {
  return (
    <div className="book">
      {book.small_image_url && <img src={book.small_image_url} alt="" loading="lazy" />}
      <div className="book-info">
        <span className="book-title">{book.title}</span>
        <span className="book-author">{book.authors}</span>
        <span className="book-meta">
          {book.average_rating && `★ ${book.average_rating.toFixed(2)}`}
          {book.original_publication_year && ` · ${formatYear(book.original_publication_year)}`}
          {` · #${book.id}`}
        </span>
        <span>
          {book.available ? (
            <span className="badge available">Available</span>
          ) : (
            <span className="badge unavailable">Checked out</span>
          )}
        </span>
      </div>
    </div>
  );
}
