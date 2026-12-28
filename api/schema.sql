CREATE TABLE IF NOT EXISTS solicitudes (
  id INTEGER PRIMARY KEY,
  fecha_utc TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  nombre TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  correo TEXT NOT NULL,
  pais TEXT NOT NULL,
  modalidad TEXT NOT NULL,
  experiencia TEXT NOT NULL,
  tecnicas TEXT NOT NULL
);
