import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Autor from "./components/Autor";
import Year from "./components/Year";
import "./App.css";

export default function App() {
  const [books, setBooks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [query, setQuery] = useState("programación");
  const [loading, setLoading] = useState(false);
  const [firstVisit, setFirstVisit] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newBook, setNewBook] = useState({ title: "", authors: "", year: "" });
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  useEffect(() => {
    const raw = localStorage.getItem("favorites");
    if (raw) {
      try {
        setFavorites(JSON.parse(raw));
      } catch {
        setFavorites([]);
      }
    }

    // Mostrar mensaje de bienvenida solo 2 segundos
    setTimeout(() => {
      setFirstVisit(false);
      fetchBooks(query);
    }, 2000);
  }, []);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  async function fetchBooks(q = "programación") {
    setLoading(true);
    try {
      const encoded = encodeURIComponent(q || "programación");
      const resp = await fetch(
        `https://openlibrary.org/search.json?q=${encoded}&limit=12`
      );
      const data = await resp.json();
      const mapped = (data.docs || []).map((doc) => ({
        id: doc.key || `${doc.title}-${doc.first_publish_year || "n"}`,
        title: doc.title,
        authors: doc.author_name || [],
        year: doc.first_publish_year || null,
        cover_i: doc.cover_i || null,
      }));
      setBooks(mapped);
    } catch (err) {
      console.error("Error buscando libros:", err);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }

  function addFavorite(book) {
    if (favorites.some((f) => f.id === book.id)) return;
    setFavorites([...favorites, book]);
  }

  function submitNewBook(e) {
    e.preventDefault();
    if (!newBook.title.trim()) return alert("El título es requerido.");
    const id = `manual-${Date.now()}`;
    const book = {
      id,
      title: newBook.title.trim(),
      authors: newBook.authors
        ? newBook.authors.split(",").map((s) => s.trim())
        : [],
      year: newBook.year ? Number(newBook.year) : null,
    };
    setFavorites((prev) => [...prev, book]);
    setNewBook({ title: "", authors: "", year: "" });
    setShowAddModal(false);
  }

  function requestDelete(id) {
    setConfirmDelete({ open: true, id });
  }

  function confirmDeleteFavorite() {
    const id = confirmDelete.id;
    setFavorites((prev) => prev.filter((f) => f.id !== id));
    setConfirmDelete({ open: false, id: null });
  }

  function cancelDelete() {
    setConfirmDelete({ open: false, id: null });
  }

  function isFavorited(id) {
    return favorites.some((f) => f.id === id);
  }

  // 🎬 Pantalla de bienvenida
  if (firstVisit) {
    return (
      <div className="welcome-screen">
        <div className="welcome-box">
          <h1>📚 Bienvenido a tu biblioteca</h1>
          <p>Organiza, busca y guarda tus libros favoritos</p>
          <div className="loader"></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header
        query={query}
        setQuery={setQuery}
        onSearch={() => fetchBooks(query)}
        onOpenAddModal={() => setShowAddModal(true)}
      />

      <main className="main-container">
        <section>
          <h2>Libros desde API</h2>

          {loading ? (
            <div className="loading-screen">
              <div className="loader"></div>
              <p>Buscando libros...</p>
            </div>
          ) : (
            <div className="books-grid">
              {books.map((b) => (
                <article key={b.id} className="book-card">
                  {b.cover_i ? (
                    <img
                      src={`https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`}
                      alt={b.title}
                    />
                  ) : (
                    <div className="no-cover">Sin portada</div>
                  )}

                  <h3>{b.title}</h3>
                  <p>
                    <Autor authors={b.authors} />
                  </p>
                  <Year year={b.year} />

                  <div className="buttons">
                    <button
                      className={
                        isFavorited(b.id) ? "btn-green" : "btn-primary"
                      }
                      onClick={() => addFavorite(b)}
                      disabled={isFavorited(b.id)}
                    >
                      {isFavorited(b.id)
                        ? "En favoritos"
                        : "Agregar a Favoritos"}
                    </button>
                    <button
                      className="btn-gray"
                      onClick={() => {
                        navigator.clipboard?.writeText(b.title);
                        alert("Título copiado al portapapeles");
                      }}
                    >
                      Detalle
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2>Mis Favoritos</h2>
          {favorites.length === 0 ? (
            <p className="text-gray">
              No hay libros favoritos aún. Usa “Agregar a Favoritos”.
            </p>
          ) : (
            favorites.map((f) => (
              <div key={f.id} className="favorite-item">
                <div>
                  <h3>{f.title}</h3>
                  <p className="text-gray">
                    <Autor authors={f.authors} /> • <Year year={f.year} />
                  </p>
                </div>
                <button
                  className="btn-red"
                  onClick={() => requestDelete(f.id)}
                >
                  Eliminar
                </button>
              </div>
            ))
          )}
        </section>
      </main>

      {/* Modal: Agregar */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Agregar libro a Favoritos</h3>
            <form onSubmit={submitNewBook}>
              <div>
                <label>Título</label>
                <input
                  value={newBook.title}
                  onChange={(e) =>
                    setNewBook({ ...newBook, title: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Autor(es) (separar por coma)</label>
                <input
                  value={newBook.authors}
                  onChange={(e) =>
                    setNewBook({ ...newBook, authors: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Año de publicación</label>
                <input
                  type="number"
                  value={newBook.year}
                  onChange={(e) =>
                    setNewBook({ ...newBook, year: e.target.value })
                  }
                />
              </div>
              <div className="modal-buttons">
                <button
                  type="button"
                  className="btn-gray"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Agregar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Eliminar */}
      {confirmDelete.open && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirmar eliminación</h3>
            <p>¿Seguro que quieres eliminar este libro de Favoritos?</p>
            <div className="modal-buttons">
              <button className="btn-gray" onClick={cancelDelete}>
                Cancelar
              </button>
              <button className="btn-red" onClick={confirmDeleteFavorite}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


