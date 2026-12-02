import pg from "pg";

// Un "pool" es un grupo de conexiones reutilizables a la base de datos.
// La dirección viene de la variable de entorno DATABASE_URL (archivo .env).
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});

export const query = (text, params) => pool.query(text, params);
