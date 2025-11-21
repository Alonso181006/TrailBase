# TrailBase — CPSC 304 Project

## Deployment Overview

The workflow has **three parts**:

1. **Build the React app**
   The `client` directory is built into static files (`client/dist/`).

2. **Upload the backend + frontend to remote.students.cs.ubc.ca**
   Your Express backend runs on the remote host, where OracleDB is accessible.

3. **Start two processes automatically:**

   - Remote Oracle server (runs Express backend)
   - Local SSH tunnel (connects your browser to the remote backend)

---

## Running the App

### 1. Prerequisites

Before running anything, make sure:

- You can SSH into your UBC remote account:

  ```bash
  ssh yourcwl@remote.students.cs.ubc.ca
  ```

- Your `.env` file in `server/` is configured:

  ```env
  ORACLE_USER=ora_[your_cwl]
  ORACLE_PASS=a[your_student_number]
  ORACLE_HOST=dbhost.students.cs.ubc.ca
  ORACLE_PORT=1522
  ORACLE_DBNAME=stu
  PORT=65535
  ```

- Both **client** and **server** dependencies are installed:

  ```bash
  cd client && npm install
  cd ../server && npm install
  ```

---

### 2. Deploy & Run

Once everything is set up, just run:

```bash
chmod +x deploy.sh
./deploy.sh
```

This script will:

1. **Build** the React app (`npm run build`)
2. **Copy** the build output into `server/public/`
3. **Upload** the backend to your remote host (`remote.students.cs.ubc.ca`)
4. **Start** the remote Oracle server in a new Terminal window
5. **Open** an SSH tunnel locally in your original Terminal window

Once it’s done, you’ll see two macOS Terminal windows:

- One running your **remote Oracle server** (on remote.students.cs.ubc.ca)
- One running the **local SSH tunnel**

---

### 3. Accessing the App

After both windows are running, your app will be accessible at:

```
http://localhost:<local_port>
```

The exact port will be displayed in your tunnel Terminal window — usually something between `55000–60000`.

## Useful Commands

```bash
# Rebuild the frontend only
cd client && npm run build

# Run the server locally (for testing only, Oracle won’t connect)
cd server && npm start

# Clean up old builds
rm -rf client/dist server/public
```
