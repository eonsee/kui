// `api` reads the original mayekun.com SmartAdmin backend; `db` reads the
// local SQLite database. Deployments on Vercel default to `api` because the
// serverless runtime cannot persist the database file.
export const USE_REMOTE_API =
  process.env.CONTENT_SOURCE === "api" ||
  (process.env.CONTENT_SOURCE !== "db" && process.env.VERCEL === "1");
