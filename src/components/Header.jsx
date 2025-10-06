import React from "react";
import "../index.css";

export default function Header({ query, setQuery, onSearch, onOpenAddModal }) {
  return (
    <header>
      <div className="header-content">
        <div>
          <h1>Biblioteca - Parcial</h1>
          <p>Lista de libros y favoritos</p>
        </div>

        <div className="search-bar">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar libros..."
          />
          <button onClick={onSearch}>Buscar</button>
          <button onClick={onOpenAddModal}>Agregar Favorito</button>
        </div>
      </div>
    </header>
  );
}
