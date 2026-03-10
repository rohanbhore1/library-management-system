# Troubleshooting Guide

Most issues can be resolved with `npm stop` followed by `npm start`.
For a completely fresh start, run `npm run reset`.

---

## "npm start fails — node not found"

Node.js is not installed or is too old (you need v18 or higher).

**Fix:** Download and install the latest LTS version from:
[https://nodejs.org/en/download](https://nodejs.org/en/download)

After installing, close and reopen your terminal, then run `npm start` again.

---

## "Permission denied" (Mac or Linux)

The setup script doesn't have execute permission.

**Fix:**
```bash
chmod +x setup.js stop.js reset.js
npm start
```

---

## "Port already in use"

Another application is using port 3001 (backend) or 5173 (frontend).

**Automatic fix:** `setup.js` detects port conflicts and automatically switches to the next available port. The URLs in your `.env` files will be updated automatically.

**If it persists:**
```bash
npm stop
npm start
```

If you still see port conflicts, something else on your machine is using those ports. The setup script will find free ports automatically — you don't need to change anything manually.

---

## "App was running but the terminal was closed"

The background processes are still running. The `.pids` file tracks them.

**Fix:**
```bash
npm stop
npm start
```

---

## "Database empty or corrupted"

The SQLite database file may have been partially written or corrupted.

**Fix:** This wipes all checkout history and reloads 200 books:
```bash
npm run reset
```

Your app preferences (theme, email session) are stored in the browser's localStorage and are not affected by a database reset.

---

## "Complete fresh start"

If everything seems broken and you want to start from scratch:

```bash
npm run reset
```

This stops the app, deletes the database, re-runs migrations, reloads all 200 books, and restarts everything. It takes about 30 seconds.

---

## Checking logs

If the app starts but behaves unexpectedly, check the backend logs:

```bash
cat backend/logs/app.log
```

The frontend logs are printed to the terminal where `npm start` was run.

---

## Still stuck?

Check [GitHub Issues](https://github.com/YOUR_USERNAME/library-management-system/issues) or open a new one with the output of `cat backend/logs/app.log`.
