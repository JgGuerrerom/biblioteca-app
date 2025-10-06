import React from "react";

export default function Year({ year }) {
  return (
    <span className="text-gray">
      {year ? `Publicado: ${year}` : "Año desconocido"}
    </span>
  );
}
