import React from "react";

export default function Autor({ authors }) {
  if (!authors || (Array.isArray(authors) && authors.length === 0)) {
    return <span className="text-italic text-gray">Autor desconocido</span>;
  }

  if (typeof authors === "string") return <span>{authors}</span>;

  return <span>{authors.join(", ")}</span>;
}
