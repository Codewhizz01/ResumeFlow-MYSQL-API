#  Database Design: Models & ER Diagram 

---

##  Summary

Set up a real MySQL database for the **ResumeFlow** project using **Sequelize ORM**, as a standalone practice project (`resumeflow-mysql-api`) alongside the existing JSON-based mock database backend (`resumeflow-json-api`). Today's work did not involve writing a single API — it was about telling the database what our data looks like: nine tables, the columns in each, and how they connect. One command was run per table, and each command wrote two files at once.

---

## Project Structure

Both projects live together locally under one parent folder for convenience, but are maintained as **two separate Git repositories** to keep commit history clean:

```
D:\resumeflow-projects\
├── resumeflow-json-api\      # existing JSON fake-db backend
└── resumeflow-mysql-api\     # this task's MySQL/Sequelize project
```

---

## Key Concept — Model vs. Migration

Every `model:generate` command creates **two files at once**:

| File | Location | Role |
|---|---|---|
| **Migration** | `migrations/` | A set of instructions — *"make a table called users with these columns."* Run once, and the table exists in the database. |
| **Model** | `models/` | How the running app reads and writes rows in that table every day. |

> **Migration builds the shelf; model puts things on and off the shelf.** One command writes both, already matching each other.

---

##  Part 1 — Project Setup

Initialized a fresh Node.js project and installed Sequelize with the MySQL driver:

```bash
mkdir resumeflow-mysql-api
cd resumeflow-mysql-api
npm init -y
npm install sequelize sequelize-cli mysql2
npx sequelize-cli init
```

This created the standard Sequelize folder structure:

| Folder | Purpose |
|---|---|
| `config/` | Database connection settings |
| `models/` | Sequelize model definitions |
| `migrations/` | Database schema change scripts |
| `seeders/` | Future test data insertion |

**Database Connection** — updated `config/config.json` with local MySQL credentials. Had to reset the MySQL root password via MySQL Workbench first (forgotten password):

```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'newpassword';
FLUSH PRIVILEGES;
```

Then created the database:

```bash
npx sequelize-cli db:create
```

 **Result:** `Database database_development created.`

---

##  The Nine Commands (In Order)

The order is not random — it follows what depends on what (each parent table must exist before a child table can reference it):

```bash
npx sequelize-cli model:generate --name User \
  --attributes name:string,email:string,password:string,tier:enum:'{free,pro}',aiCredits:integer

npx sequelize-cli model:generate --name Template \
  --attributes name:string,config:text

npx sequelize-cli model:generate --name Document \
  --attributes title:string,type:enum:'{resume,cover_letter}',userId:integer,templateId:integer

npx sequelize-cli model:generate --name Section \
  --attributes heading:string,position:integer,documentId:integer

npx sequelize-cli model:generate --name Item \
  --attributes content:text,position:integer,sectionId:integer

npx sequelize-cli model:generate --name Version \
  --attributes snapshot:text,label:string,documentId:integer

npx sequelize-cli model:generate --name Application \
  --attributes company:string,role:string,status:enum:'{saved,applied,interview,offer,rejected}',userId:integer,documentId:integer

npx sequelize-cli model:generate --name Share \
  --attributes slug:string,documentId:integer

npx sequelize-cli model:generate --name Export \
  --attributes format:enum:'{pdf,docx}',fileUrl:string,documentId:integer,userId:integer
```

Each command generated both a model file (`models/`) and a matching migration file (`migrations/`).

---

##  The Nine Tables — What Each Holds

| Table | What it stores | Points to |
|---|---|---|
| **users** | the account: name, email, password, tier, AI credits | nothing (top of the tree) |
| **templates** | a design a resume can use | nothing |
| **documents** | one resume or cover letter — the central table | users, templates |
| **sections** | a block in a document (Experience, Skills) | documents |
| **items** | one line inside a section (a single job) | sections |
| **versions** | a saved snapshot of a document | documents |
| **applications** | a tracked job application | users, documents |
| **shares** | a public link to a document | documents |
| **exports** | a generated PDF or DOCX record | documents, users |

---

##  Entity Relationship Diagram

**9 tables, 10 foreign keys. Arrow points from child to the parent it references.**
Red = `ON DELETE CASCADE` · Grey = `ON DELETE SET NULL`

```mermaid
erDiagram
    USER ||--o{ DOCUMENT : "creates"
    USER ||--o{ APPLICATION : "tracks"
    USER ||--o{ EXPORT : "requests"
    TEMPLATE ||--o{ DOCUMENT : "used by"
    DOCUMENT ||--o{ SECTION : "contains"
    DOCUMENT ||--o{ VERSION : "has history"
    DOCUMENT ||--o{ APPLICATION : "attached to"
    DOCUMENT ||--o{ SHARE : "shared via"
    DOCUMENT ||--o{ EXPORT : "exported as"
    SECTION ||--o{ ITEM : "contains"

    USER {
        int id PK
        string name
        string email UK
        string password
        enum tier
        int aiCredits
    }
    TEMPLATE {
        int id PK
        string name
        text config
    }
    DOCUMENT {
        int id PK
        string title
        enum type
        int userId FK
        int templateId FK
    }
    SECTION {
        int id PK
        string heading
        int position
        int documentId FK
    }
    ITEM {
        int id PK
        text content
        int position
        int sectionId FK
    }
    VERSION {
        int id PK
        text snapshot
        string label
        int documentId FK
    }
    APPLICATION {
        int id PK
        string company
        string role
        enum status
        int userId FK
        int documentId FK
    }
    SHARE {
        int id PK
        string slug UK
        int documentId FK
    }
    EXPORT {
        int id PK
        enum format
        string fileUrl
        int documentId FK
        int userId FK
    }
```

**Relationship key:**

| Relationship | On Delete | Notes |
|---|---|---|
| User → Document | CASCADE | Deleting a user removes their documents |
| User → Application | CASCADE | Deleting a user removes their applications |
| User → Export | CASCADE | Deleting a user removes their exports |
| Template → Document | **SET NULL** | A document survives even if its template is deleted |
| Document → Section | CASCADE | Deleting a document removes its sections |
| Document → Version | CASCADE | Deleting a document removes its version history |
| Document → Application | CASCADE | Deleting a document removes linked applications |
| Document → Share | CASCADE | Deleting a document removes its share links |
| Document → Export | CASCADE | Deleting a document removes its export records |
| Section → Item | CASCADE | Deleting a section removes its items |

`users` sits at the top of the tree with nothing pointing to it. `documents` is the central table that almost everything else points back to.

---

##  Part 2 — Understanding the Generated Structure (Before Editing)

Inspected the generated files to see their default, incomplete state — before any manual edits:

- **Models** — `static associate(models) { // define association here }` was empty. Sequelize doesn't automatically know how tables relate to each other.
- **Migrations** — foreign key columns like `userId` were generated as plain integer columns:

```js
userId: {
  type: Sequelize.INTEGER
}
```

No `references`, no `onDelete` behavior — MySQL wasn't enforcing any relationship yet, just storing a plain number. This confirmed `model:generate` only scaffolds columns, not real relationships — those must be added by hand, matching the ER diagram.

---

##  Part 3 — Adding Real Foreign Keys & Associations

For all nine models, added two things per the ER diagram's relationship rules:

**1. Migrations** — added real foreign key constraints. Example (`documents` → `users`):

```js
userId: {
  type: Sequelize.INTEGER,
  references: { model: 'Users', key: 'id' },
  onUpdate: 'CASCADE',
  onDelete: 'CASCADE'
}
```

**2. Models** — added `associate()` relationships. Example (Document model):

```js
static associate(models) {
  Document.belongsTo(models.User, { foreignKey: 'userId' });
  Document.hasMany(models.Section, { foreignKey: 'documentId', onDelete: 'CASCADE' });
}
```

Applied similar `belongsTo` / `hasMany` relationships across all nine models, covering every relationship shown in the ER diagram above.

**Bug encountered & fixed** — found a stray extra closing brace `}` in `export.js`'s `associate()` block, causing a syntax error (`Declaration or statement expected`). Fixed by removing the duplicate brace and confirming the Problems tab showed 0 errors before proceeding.

**Migration Run:**

```bash
npx sequelize-cli db:migrate
```

 **Result:** All 9 tables migrated successfully, in correct dependency order:

```
User → Template → Document → Section → Item → Version → Application → Share → Export
```

All foreign key constraints verified as properly applied in MySQL Workbench.

---

##  Useful Sequelize CLI Migration Commands

| Command | What it does |
|---|---|
| `npx sequelize-cli db:migrate` | build every table |
| `npx sequelize-cli db:migrate:undo` | undo the last table |
| `npx sequelize-cli db:migrate:undo:all` | undo everything |
| `npx sequelize-cli db:migrate:status` | see what has run |

---

##  Part 4 — Breaking It On Purpose

**Test 1: Wrong migration order** — renamed the Document migration file's timestamp to run before the User migration. Ran:

```bash
npx sequelize-cli db:migrate:undo:all
npx sequelize-cli db:migrate
```

**Result:** MySQL threw a foreign key constraint error, since Document tries to reference the Users table before it exists yet. This confirmed why migration file naming/timestamps matter — Sequelize runs them in filename order, and a child table's migration must always come after its parent's.

**Recovery** — renamed the file back to its correct original timestamp, then re-ran:

```bash
npx sequelize-cli db:migrate:undo:all
npx sequelize-cli db:migrate
```

All 9 tables migrated cleanly again, confirming the fix worked.

**Test 2: Invalid enum value** — attempted to insert a row with an invalid enum value directly in MySQL:

```sql
INSERT INTO Documents (title, type, userId, createdAt, updatedAt)
VALUES ('Test', 'invalid_type', 1, NOW(), NOW());
```

**Result:** MySQL rejected the insert, since `'invalid_type'` isn't one of the defined ENUM values (`'resume'`, `'cover_letter'`). This confirmed the ENUM constraint set in the migration is enforced at the database level, not just in application code.

---

##  Outcome

- Fully working MySQL database (`database_development`) with 9 properly related tables
- All foreign keys enforced at the database level (CASCADE / SET NULL behaviors applied per relationship, matching the ER diagram)
- All Sequelize model associations correctly defined for future API queries (e.g. `Document.findAll({ include: [User, Template] })`)
- Verified error handling by intentionally breaking migration order and inserting invalid enum data
- Clean separation maintained between this MySQL practice project and the original JSON-based ResumeFlow backend


------------------Day-23----------------------------------------------

##  Promises — Why They Exist, How They Work

**Promise** — a way to handle something that takes time, like a database call or a request to the internet. Instead of freezing and waiting, the code gets a Promise immediately, and the real result arrives later. Three states: **pending** (waiting), **resolved** (worked), **rejected** (failed). `.then` runs on success, `.catch` runs on failure.



**Why they exist**
- JavaScript is single-threaded — it can only do one thing at a time
- Some operations take real time to finish (database calls, file reads, network requests)
- Without Promises, the entire program would freeze while waiting for these slow operations to complete
- Promises let the code start a slow task, move on, and come back to the result once it's ready — without blocking everything else

**How they work**
- A Promise is a placeholder object representing a value that isn't ready yet, but will be eventually
- Every Promise starts in the **pending** state — neither succeeded nor failed yet
- It then settles into one of two final states:
  - **resolved** (fulfilled) — the operation completed successfully
  - **rejected** — the operation failed
- Once a Promise settles, it never changes state again
- `.then()` runs a function when the Promise resolves successfully
- `.catch()` runs a function when the Promise rejects
- `async`/`await` is a cleaner syntax built on top of the same Promise mechanism — `await` pauses just that function until the Promise settles, then gives back the real result

**Where they're actually used**
- Any Sequelize database call (`findOne`, `create`, `update`, `destroy`)
- `bcrypt.hash()` and `bcrypt.compare()`
- `jwt.sign()` and `jwt.verify()`
- Any API request or file operation

**The core benefit**
- While one request is waiting on a Promise to settle, the server isn't frozen — it can work on other incoming requests at the same time
- This is what allows a single Node.js server to handle many users simultaneously, even though JavaScript itself runs one thing at a time


**Callback hell** — when one slow task depends on another, and that on another, using callbacks, the code nests deeper and deeper and drifts to the right. It becomes hard to read and even harder to handle errors properly.

**Solutions to callback hell** — Promises flatten the nesting with a clean `.then` chain instead of callbacks inside callbacks. `async`/`await` goes one step further, letting the slow steps be written as if they run line by line, top to bottom — reads like normal code, and keeps error handling in one place (`try`/`catch`).
---


| | `.then()` / `.catch()` | `async` / `await` |
|---|---|---|
| **Success handling** | `.then((result) => {...})` | `const result = await somePromise();` |
| **Failure handling** | `.catch((error) => {...})` | `catch (error) { ... }` inside `try` |
| **Structure** | Chained onto the Promise itself | Needs an `async` function wrapper |
| **Readability** | Fine for one step, gets nested for multiple | Reads top-to-bottom like normal code, even with many steps |



---------------------Day-24--------------------------------------

#  Day 24 — Auth, JWT, and npm Versions

##  Task Description 

We learned how authentication works in a Node.js application using register, login, reset password, JWT (JSON Web Token), bcrypt, and npm version symbols (^ and ~). We understood that passwords should never be stored in plain text. Instead, they are converted into a secure one-way hash using bcrypt, making them impossible to recover even if the database is leaked. During login, bcrypt compares the entered password with the stored hash to verify the user.





##  Notes — 

**Register** — creates the account, hashes the password so it's never stored as typed, and returns a token right away so the user is logged in immediately after sigup.


<img src="./images/register.png" alt="register">


**Login** — finds the user by email, compares the typed password against the stored hash with `bcrypt.compareSync`, and issues a fresh token only if they match.

<img src="./images/login.png" alt="login">



**Reset password** — finds the user, hashes the new password the same way, and overwrites the old hash — so the old password stops working immediately, only the new one succeeds.

<img src="./images/resetpassword.png" alt="resetpassword">


**Why we hash** — a hash is one-way; it can never be reversed back into the original password, so even if the database leaks, no one can read anyone's real password.

**Stored password example** — `$2b$10$KR0tMiO/l6JH51Bipc3EPuWnSvA9q6QxRx5lR59WI3YuCCvNJ8Smu` — completely unreadable, no trace of the original.

**JWT structure** — a token is three parts joined by dots: `header.payload.signature`.

<img src="./images/jwt.png" alt="jwt structure">



- **Header** — `{ alg: 'HS256', typ: 'JWT' }` — just algorithm info.
- **Payload** — `{ id: 5, role: 'student', iat, exp }` — the actual data, but readable by anyone with the token, so nothing secret goes here.
- **Signature** — made from our secret key; if even one character of the token changes, the signature breaks and verification fails.

**jwt.verify** — one line that protects every route: a real token verifies successfully and returns the user; a tampered token is rejected with "invalid signature."

**npm version symbols** — a version is MAJOR.MINOR.PATCH, e.g. `4.17.21`.
- No symbol (`4.17.21`) — locks to that exact version only.
- `~` tilde (`~4.17.21`) — allows patch updates only, e.g. `4.17.22`.
- `^` caret (`^4.17.21`) — allows minor + patch updates, e.g. `4.18.0`, `4.99.9`, but never jumps to `5.0.0`.
- None of these cross a major version automatically, since a major bump can break existing code.

---



##  My package.json Versions

All dependencies in `resumeflow-mysql-api` use `^` (caret), meaning each allows minor + patch updates but never jumps to the next major version:

| Package | Version | Allows |
|---|---|---|
| bcryptjs | ^3.0.3 | 3.0.3 → any 3.x.x, never 4.0.0 |
| cors | ^2.8.6 | 2.8.6 → any 2.x.x, never 3.0.0 |
| dotenv | ^17.4.2 | 17.4.2 → any 17.x.x, never 18.0.0 |
| express | ^5.2.1 | 5.2.1 → any 5.x.x, never 6.0.0 |
| jsonwebtoken | ^9.0.3 | 9.0.3 → any 9.x.x, never 10.0.0 |
| mysql2 | ^3.23.2 | 3.23.2 → any 3.x.x, never 4.0.0 |
| sequelize | ^6.37.8 | 6.37.8 → any 6.x.x, never 7.0.0 |
| sequelize-cli | ^6.6.5 | 6.6.5 → any 6.x.x, never 7.0.0 |


-------------Day-25--------------------------------

#  Day 25 — Callbacks in Node.js, and How to Escape Callback Hell


## What a Callback Is

A **callback** is a function passed into another function, to be run later — usually once some task finishes. Instead of returning a value immediately, the outer function *calls back* into the function you gave it once it's ready.

```javascript
function orderFood(callback) {
  console.log("Ordered food");
  callback();
}

orderFood(function() {
  console.log("Eat!");
});
```

**Output:**
```
Ordered food
Eat!
```

**When we use them:**
- Reading/writing files
- Database queries
- API/network requests
- Timers (`setTimeout`, `setInterval`)
- Responding to user actions (clicks, form submissions)

Anywhere a task takes real time to complete, a callback lets the code say "once this finishes, run this next."

---

##  Error-First Callbacks — Node.js's Real Pattern

Node.js has a standard convention: the **first argument is always reserved for an error** (or `null` if there wasn't one), and the second argument is the actual result.

```javascript
function readFile(name, callback) {
  if (!name) {
    return callback("No file name given");
  }
  callback(null, "File contents here");
}

readFile("notes.txt", function(error, data) {
  if (error) {
    console.log("Error:", error);
  } else {
    console.log("Got:", data);
  }
});

readFile("", function(error, data) {
  if (error) {
    console.log("Error:", error);
  } else {
    console.log("Got:", data);
  }
});
```

**Output:**
```
Got: File contents here
Error: No file name given
```

This pattern shows up everywhere in real Node.js code — always check `error` first before trusting `data`, since if something went wrong, `data` isn't reliable.

---

## Callback Hell — Why the Nesting Happens

When one step depends on the result of the previous step, and that depends on the one before it, callbacks naturally end up **nested inside each other**. The code drifts further right with every added step.

```javascript
function wake(cb) { console.log("Wake"); cb(); }
function brush(cb) { console.log("Brush"); cb(); }
function bath(cb) { console.log("Bath"); cb(); }

wake(function() {
  brush(function() {
    bath(function() {
      console.log("Ready!");
    });
  });
});
```

**Output:**
```
Wake
Brush
Bath
Ready!
```

**Why this is a problem:**
- Hard to read — the actual order of steps gets buried in nested braces
- Hard to handle errors — needs a check at every single nesting level
- Hard to modify — adding or removing a step means re-indenting everything below it

---

## Fix 1 — Breaking Steps Into Named Functions

Instead of nesting anonymous functions, give each step its **own named function** that calls the next step directly. This removes the nesting completely.

```javascript
function wake2() { console.log("Wake"); brush2(); }
function brush2() { console.log("Brush"); bath2(); }
function bath2() { console.log("Bath"); done2(); }
function done2() { console.log("Ready!"); }

wake2();
```

**Output (same as before, but flat code):**
```
Wake
Brush
Bath
Ready!
```

**Why this helps:** each function is short and readable on its own, and the "flow" is just a series of direct calls — no deep indentation. **Limitation:** works cleanly for simple sequences, but gets harder once you need to pass data between steps or handle errors consistently across all of them.

---

##  Fix 2 — Promises with `.then()`

A Promise wraps the async operation, and `.then()` lets steps chain in a flat, readable line instead of nesting.

```javascript
function cook() {
  return new Promise(function(resolve) {
    resolve("Food ready");
  });
}

cook().then(function(result) {
  console.log(result);
});
```

**Output:**
```
Food ready
```

Multiple steps can chain with `.then().then().then()` instead of nesting deeper — each `.then()` runs after the previous one resolves, staying at the same indentation level.

---

##  Fix 3 — `async` and `await`

Building on Promises, `async`/`await` lets asynchronous code *look* completely synchronous — no `.then()` chains, just normal top-to-bottom lines.

```javascript
function makeTea() {
  return new Promise(function(resolve) {
    resolve("Tea ready");
  });
}

async function serveTea() {
  const result = await makeTea();
  console.log(result);
}

serveTea();
```

**Output:**
```
Tea ready
```

`await` pauses just this function until the Promise resolves, then hands back the real value — reading top to bottom exactly like regular code, with error handling centralized in one `try`/`catch` if needed.

---

##  Practices for Writing Callbacks

- Always follow the **error-first** pattern (`callback(error, result)`) for consistency
- Keep callback functions **short and named** where possible, rather than deeply nested and anonymous
- Prefer **Promises or async/await** over raw nested callbacks once there are more than 2–3 sequential async steps
- Always check the error argument **before** trusting the result argument
- Avoid mixing styles (callbacks + Promises) in the same function — pick one pattern and stay consistent

---

##  Important points  — Callback Hell & How Each Fix Solves It

**What callback hell is** — it happens when several asynchronous steps depend on each other, and each one is handled with a callback nested inside the previous one. The code keeps indenting further right with every added step, making it hard to read, hard to trace the actual order of events, and hard to add proper error handling at every level.

**How named functions fix it** — instead of nesting functions inside each other, each step becomes its own separate, named function that simply calls the next step when it's done. This removes the nesting entirely — the code reads as a flat sequence of function calls, though it still doesn't give one clean, unified way to handle errors across all steps.

**How Promises fix it** — a Promise represents a task that will finish later, and `.then()` lets steps chain one after another at the same indentation level, instead of nesting. Errors can be caught in one `.catch()` at the end of the chain, rather than needing a check at every step.

**How async/await fixes it** — built on top of Promises, `await` pauses execution until a step's Promise resolves, letting each step be written as a normal line of code. This makes asynchronous code read almost exactly like regular, synchronous, top-to-bottom code — and errors can be handled with a single `try`/`catch` wrapping all the steps at once.

---

##  My Own Callback Example — `playSong`

**Nested (callback hell) version:**
```javascript
function loadSong(cb) {
  console.log("Loading song");
  cb();
}

function connectSpeaker(cb) {
  console.log("Connecting speaker");
  cb();
}

function adjustVolume(cb) {
  console.log("Adjusting volume");
  cb();
}

loadSong(function() {
  connectSpeaker(function() {
    adjustVolume(function() {
      console.log("Playing! 🎵");
    });
  });
});
```

**Output:**
```
Loading song
Connecting speaker
Adjusting volume
Playing! 
```

**Refactored — named functions (Fix 1):**
```javascript
function loadSong2() {
   console.log("Loading song"); 
   connectSpeaker2(); }
function connectSpeaker2() {
   console.log("Connecting speaker"); 
   adjustVolume2(); }
function adjustVolume2() { 
  console.log("Adjusting volume"); 
  play2(); }
function play2() {
   console.log("Playing! ");
    }

loadSong2();
```

**Output (same result, flat code):**
```
Loading song
Connecting speaker
Adjusting volume
Playing! 
```

---



