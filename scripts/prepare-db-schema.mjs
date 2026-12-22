import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sqliteSchema = path.join(root, "prisma", "schema.prisma");
const pgSchema = path.join(root, "prisma", "schema.postgresql.prisma");

const forcePostgres = process.argv.includes("--postgres");
const dbUrl = process.env.DATABASE_URL || "";
const isPostgresUrl = dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

if (forcePostgres || isPostgresUrl) {
  if (!fs.existsSync(pgSchema)) {
    console.error("Missing prisma/schema.postgresql.prisma");
    process.exit(1);
  }
  fs.copyFileSync(pgSchema, sqliteSchema);
  console.log("[prepare-db-schema] Switched prisma/schema.prisma to PostgreSQL provider.");
} else {
  console.log("[prepare-db-schema] Keeping current SQLite prisma/schema.prisma for local development.");
}
