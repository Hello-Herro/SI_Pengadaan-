import mysql from "mysql2/promise"

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "db_proyek_uas",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

export async function query(sql: string, values?: any[]) {
  try {
    const connection = await pool.getConnection()
    try {
      const [results] = await connection.execute(sql, values || [])
      return results
    } finally {
      connection.release()
    }
  } catch (error) {
    console.error("[v0] Database Error:", error)
    throw error
  }
}

export const db = {
  getConnection: () => pool.getConnection(),
  query: query,
  pool: pool,
}

export default pool
