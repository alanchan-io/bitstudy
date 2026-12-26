---
title: 'The Big Picture of a Website: Frontend, Backend, and Deployment'
order: 1
level: 2
minutes: 22
summary: 'Starting from the web pages you open every day, dissect the five stages of how a website works behind the scenes, understand how the frontend, backend, and database divide labor, learn the development workflow and essential tools, and follow a roadmap from zero to launch to build a complete map for the following chapters.'
---

:::note[📌 Chapter Highlights]
You open websites every day: searching for information, shopping, filling out forms, watching videos. However, when you want to build a website yourself, the picture suddenly becomes blurry—how are those texts, buttons, and images laid out? After clicking "Submit", where does the data go? How do others connect to your website through a URL? This chapter won't rush into writing code; instead, it takes you to a high vantage point to clearly see the complete picture of a website from the browser to the server, and finally to launch. After reading this chapter, you will know what each stage is responsible for, how they communicate with each other, and be able to map out a clear path for your upcoming learning.
:::

## 1-1 What Parts Make Up a Website?

Let's start with the most ordinary browsing session. When you type a URL into the browser and press Enter, the page seems to appear in an instant, but behind the scenes, a series of roles pass the baton in sequence.

| Role | Responsibility | Everyday Analogy |
| --- | --- | --- |
| Browser | Parses code, draws the screen, receives your actions | The customer and the storefront counter |
| Domain & DNS | Translates memorable URLs into server network addresses | A GPS navigation system turning a store name into an address |
| Frontend | Determines how the screen looks and how interactions behave | The storefront decor, menu, and waiters |
| Backend | Handles requests, computes logic, reads and writes data | The back kitchen and office staff |
| Database | Stores long-term data in a structured way | The warehouse and ledger books |
| Server & Deployment Environment | Keeps the program providing services 24/7 to the outside world | The store location itself, plus water and electricity |

This path can be condensed into one sentence: **the browser sends a request, and the server returns a response**. The frontend mostly lives inside the browser, while the backend and database live on the server. They communicate over the network via the Hypertext Transfer Protocol (HTTP).

A practical example: you click "Add to Cart" on a shopping website.

1. The browser runs the frontend program to find out which product you clicked.
2. The frontend sends an HTTP request telling the backend, "Add product ID A100 to this person's shopping cart."
3. The backend checks whether the product exists and if there is enough stock, then writes the result into the database.
4. The backend returns "Added, currently 3 items in total," and the frontend updates the number on the screen accordingly.

:::tip[💡 Quick Tip]
When debugging, first ask "which layer did the problem fall into?": if the layout is crooked or clicking does nothing, it's mostly the frontend; if data is calculated wrong or can't be saved, it's mostly the backend or database; if you can't connect at all or see "page not found", check the domain, server, and deployment settings first. Judging by layers saves you half the detours.
:::

:::warning[⚠️ Common Mistake]
Thinking that "frontend is just design, and backend is just programming." In fact, both sides write code: the frontend uses HTML, CSS, and JavaScript to control the screen and interactions; the backend also writes code to handle logic and data. The difference lies in **where the code runs and what resources it can access**, not whether code is written.
:::

:::example[📝 Example 1: Layering a Single Operation]
**Problem**: A user clicks "Log In" on a blog, enters their username and password, and smoothly enters the admin dashboard. Please point out in order which roles are involved in this process and what each one does.

**Steps**:

1. Frontend: Displays the login form, collects the username and password, and packs and sends the data when the button is clicked.
2. Network & Backend: Receives the request, checks if the username exists, and verifies if the password is correct.
3. Database: Queries the user table and returns the information needed for comparison.
4. Backend Response: If verification succeeds, it issues a login credential; if it fails, it returns an error message.
5. Frontend Receives Response: If successful, redirects to the dashboard page; if failed, displays a prompt next to the form.

**Answer**: This operation connects the frontend, backend, and database. The browser is only responsible for rendering and submitting; the backend is what truly judges whether the credentials are correct, and the data is stored in the database. If any layer fails, the login cannot be completed.
:::

:::example[📝 Example 2: Static Pages vs. Dynamic Pages]
**Problem**: A company has two pages: (A) an "About Us" page that purely introduces the company charter, with content that rarely changes once a year; (B) a homepage that displays "how many people are currently online." Which one needs a backend and database? Why?

**Steps**:

1. The content of (A) is the same for all visitors and does not change over time. It can be written as a file in advance and sent directly to the browser, making it a static page.
2. The number in (B) can change every minute and second. It must be calculated or queried at the moment of the request and cannot be hardcoded in advance.
3. Therefore, (B) requires the backend to compute in real time upon receiving a request, and possibly use a database or cache to get the current number of connections.

**Answer**: (A) only needs frontend files; (B) needs real-time backend processing. This difference is the first criterion for judging "whether you need a backend": does the content change depending on the user or time?
:::

:::quiz[🧠 Quiz 1-1]
**1. Which protocol does communication between the browser and the server primarily rely on?**
- [x] HTTP (Hypertext Transfer Protocol)
- [ ] SQL
- [ ] DNS

> Explanation: The frontend and backend send requests and responses via HTTP; SQL is used to query databases, and DNS translates URLs into network addresses.

**2. Which of the following is best handled by the database?**
- [x] Long-term storage of user registration data and order records
- [ ] Deciding the border radius of a button
- [ ] Displaying animations on the screen

> Explanation: The database's job is to structurally and reliably store data that needs to persist over time; appearance and animations belong to the frontend.

**3. When a user clicks "Submit" and nothing happens at all, which layer should you check first?**
- [x] Whether the frontend's events and interaction code are running properly
- [ ] The air conditioning temperature in the server room
- [ ] The database backup schedule

> Explanation: No response on click usually means the frontend didn't even trigger the submit action, so checking the browser's event handling first is the most efficient.
:::

## 1-2 Division of Labor: Frontend, Backend, and Database

After understanding the roles, let's draw the boundaries of their responsibilities even more clearly. A good division of labor is the key to keeping a website easy to maintain and scale.

| Layer | Core Responsibilities | Common Technologies | Directly Visible to Users? |
| --- | --- | --- | --- |
| Frontend | Rendering content, layout, interaction, immediate feedback | HTML, CSS, JavaScript | Source code and UI are visible |
| Backend | Business logic, permission checks, data validation, providing APIs | Node.js, Python, Java, Go | Code is hidden; only accessible via API |
| Database | Persistent storage, querying, relations, and indexing | PostgreSQL, MySQL, SQLite, MongoDB | Not directly exposed externally |

There is an important principle among the three: **Never trust the frontend**. Any check hidden in the frontend—such as "the amount must not be less than zero" or "you must be logged in to click the button"—can be bypassed by users using browser tools. Therefore, rules involving money, permissions, and data integrity must always be verified again by the backend.

Similarly, the database should not be directly exposed to the internet for browsers to connect to. Instead, the backend should act as the gatekeeper: the backend decides who can read, who can write, and which fields can be accessed.

A concrete comparison of responsibilities:

- **Frontend**: Draws a user-friendly form, immediately prompts format errors, sends requests, updates the UI.
- **Backend**: Re-validates formats, checks login status, enforces business rules, decides what data to return.
- **Database**: Safely stores the data that passes checks and retrieves it efficiently when needed.

:::tip[💡 Quick Tip]
Remember one sentence: "The frontend gives experience, the backend gives security, and the database gives memory." When you aren't sure where a piece of logic should go, ask: is it to make the screen smoother (frontend), to prevent loopholes from being exploited (backend), or to remember it the next time the page is opened (database)?
:::

:::warning[⚠️ Common Mistake]
Writing confidential information (such as database passwords or third-party API keys) directly into frontend JavaScript. Frontend code is completely downloaded to every user's browser, which is equivalent to posting your keys in public. These secrets can only be kept on the backend and managed through environment variables (discussed in detail in Chapter 9).
:::

:::example[📝 Example 1: Where Should Validation Go?]
**Problem**: A registration form requires "password must be at least 8 characters." The engineer only adds a check on the frontend and declares validation complete. Is this enough? How should it be adjusted?

**Steps**:

1. Frontend checks give users immediate feedback and improve the experience, but they cannot stop tech-savvy people from sending requests directly via code.
2. An attacker can skip the webpage and send a 2-character password directly to the backend's registration API.
3. Therefore, the backend must independently perform the same length and rule checks, rejecting and returning an error if invalid.
4. Doing it on both sides balances "usability" and "security"—this is called defensive design.

**Answer**: Not enough. Frontend validation is for experience, while backend validation is for security; for any rule involving data integrity and security, the backend must verify it again itself.
:::

:::example[📝 Example 2: Why Not Let the Frontend Connect Directly to the Database?]
**Problem**: A beginner suggests: "Wouldn't it be simpler to skip the backend and let the browser connect directly to the database to read and write?" Give two reasons against this.

**Steps**:

1. Credential leak: To let the browser connect to the database, you'd have to put the username and password in the frontend code, allowing anyone to grab them and freely manipulate the entire database.
2. No control: Without the backend layer, there is nowhere to perform permission checks, data validation, or business logic, and no way to restrict what data one person can see from another.

**Answer**: The backend is a necessary gatekeeper responsible for hiding credentials, performing validation, and enforcing access control; skipping it completely exposes your data. Unless it is a purely local, internal prototype, the frontend should never connect directly to the database.
:::

:::quiz[🧠 Quiz 1-2]
**1. Regarding "never trust the frontend," which understanding is correct?**
- [x] Frontend checks are only for user experience; critical validation must still be performed on the backend
- [ ] As long as the frontend has a check, the backend doesn't need to validate again
- [ ] Frontend code is invisible to users, so it is very safe

> Explanation: Frontend code and execution results can be manipulated by the user, so all important validations and permission judgments must be enforced on the backend.

**2. Where should third-party API keys or database passwords be placed?**
- [x] On the backend, provided via environment variables
- [ ] In frontend JavaScript files for easy reading
- [ ] Directly inside the webpage's HTML comments

> Explanation: Frontend content is downloaded to the user's browser, so putting secrets there makes them public; they should be kept in the backend environment.

**3. How should the database be accessed in a typical website architecture?**
- [x] Read and written by the backend on behalf of users, not directly exposed to the browser
- [ ] Open a port so browsers can connect directly
- [ ] Have the frontend put credentials in a form and send them to the database

> Explanation: The backend acts as an intermediary layer, centralizing validation, permissions, and logic while preventing database credential leaks.
:::

## 1-3 Development Workflow and Tools

With the division of labor clear, let's look at how real development happens. Web development is rarely "write once and launch"; rather, it is a continuously repeating cycle.

| Stage | What You Do | Common Tools |
| --- | --- | --- |
| Editing | Write HTML, CSS, JavaScript, and backend code | VS Code and other editors |
| Version Control | Record every change, collaborate, roll back when needed | Git, GitHub, GitLab |
| Local Execution | Start a server on your own computer for instant preview | Local dev server, containers |
| Debugging | Trace what went wrong in the UI, requests, and data | Browser DevTools, log files |
| Testing | Verify features work properly under expected and edge cases | Testing frameworks, E2E tools |
| Deployment | Put code onto an online server for people to access | Hosting platforms, cloud services |

Among these, the habit most worth building early is **version control**. Git keeps a snapshot of every change you make: if you break something, you can roll back; if two people edit the same place, it flags a conflict; and you can experiment with new features on branches without affecting the live stable version.

Another essential tool is **Browser Developer Tools** (press F12 to open). It provides at least three key windows:

- **Elements**: Inspect and modify HTML and CSS in real time to verify layouts.
- **Console**: View JavaScript error messages and outputs.
- **Network**: Observe the URL, parameters, status code, and response body of every HTTP request.

:::tip[💡 Quick Tip]
When you encounter "data didn't update," open the "Network" tab first and repeat the action to see whether the request was actually sent and what the backend returned. If the request wasn't sent at all, the problem is on the frontend; if the returned data is wrong, trace it to the backend. This habit quickly turns guesses into evidence.
:::

:::warning[⚠️ Common Mistake]
Testing only on your own computer and never looking at it in "another browser or another screen size." Looking normal locally doesn't mean it looks normal on a phone or in a different browser. Building the habit of resizing your window and checking mobile layouts saves you from the embarrassment of user complaints after launch.
:::

:::example[📝 Example 1: Using DevTools to Locate a Problem]
**Problem**: On an airline's booking page, after clicking "Search Flights," the screen shows "No data found," even though there should clearly be flights. Describe how you would use DevTools step by step to find the cause.

**Steps**:

1. Open the "Network" tab, click "Search Flights" again, and observe whether a request is sent.
2. If there is a request, click on it to inspect whether the URL, query parameters, and response status code match expectations.
3. If the response is 200 but the content is an empty array, the backend found no data; check the parameters or database query conditions.
4. If the response is 500, the backend crashed; check the server logs.
5. Also glance at the "Console" for any JavaScript errors to rule out the frontend breaking before sending the request.

**Answer**: Start with the "Network" tab to confirm the request and response, narrowing the problem down to frontend submission, backend processing, or database querying, and then fix the root cause instead of blindly changing code.
:::

:::example[📝 Example 2: Why Version Control Is Needed]
**Problem**: Two people are co-developing a website and simultaneously modify the homepage styles; one of them also accidentally deletes an important piece of code. Explain how Git can resolve both situations.

**Steps**:

1. Each person branches off from the same version to make edits. When merging, if they edited the same lines, Git flags a conflict and asks them to decide which part to keep rather than silently overwriting.
2. After accidentally deleting code, they can find the pre-deletion version in the commit history and restore the file without relying on memory to rewrite it.
3. Every commit includes a message, so later on they can also trace "why was it written this way originally?"

**Answer**: Git provides collaboration conflict detection and history rollback capabilities, allowing teams to experiment safely and quickly recover from mistakes. It is an indispensable safety net in modern development.
:::

:::quiz[🧠 Quiz 1-3]
**1. To confirm "after clicking the button, was the request actually sent to the backend?", which DevTools tab should you check?**
- [x] Network
- [ ] Elements
- [ ] Application icon settings

> Explanation: The Network tab lists all HTTP requests and responses, making it the first stop for tracing frontend-backend communication.

**2. Which of the following is NOT a primary problem solved by Git?**
- [x] Automatically deploying code to the production server
- [ ] Recording every modification for easy rollback
- [ ] Assisting multi-person collaboration and flagging merge conflicts

> Explanation: Version control handles history and collaboration; deployment is usually handled by a separate deployment pipeline or platform.

**3. Which of the following best reflects the debugging attitude of "verify evidence first, then edit code"?**
- [x] Check Console errors and Network requests first before guessing where the problem is
- [ ] Rewrite the entire codebase the moment an error appears
- [ ] Directly change the database password just to try it out

> Explanation: Gathering error and request evidence provided by the browser first quickly narrows the scope and avoids aimless changes.
:::

## 1-4 Roadmap from Zero to Launch

Finally, let's arrange the learning for the entire book into a single path. Rather than trying to learn every technology at once, advance in the order of "first make it visible, then interactive, then persistent, and finally live."

| Stage | Chapters | Skills You Will Gain |
| --- | --- | --- |
| Overview & Content | Chapters 1–2 | Understand website architecture and write semantic, accessible pages with HTML |
| Appearance & Interaction | Chapters 3–4 | Build responsive layouts with CSS; handle events and asynchronous data with JavaScript |
| Backend & Data | Chapters 5–6 | Design RESTful APIs, write routes and middleware, and integrate a database |
| Security & Quality | Chapters 7–8 | Implement login and permissions, defend against common attacks, and guard quality with tests |
| Launch & Project | Chapters 9–10 | Tune performance, manage configs, deploy live, and finish a complete project |

This roadmap follows two design logics. First, **each chapter builds on the previous one**: without understanding HTML, it's hard to manipulate the DOM; without understanding HTTP requests, it's hard to grasp fetch and APIs. Second, **build a working product first, then gradually reinforce it**: creating visible pages early keeps motivation high; security, testing, and performance are added one by one once real features exist.

"Launching" also shouldn't be imagined as a single instant, but rather a series of preparations:

1. Code passes tests and is verified in local and staging environments.
2. Secrets are placed in environment variables, separated from the codebase.
3. Choose a hosting platform or server, configure the domain and encrypted connection (HTTPS).
4. After deployment, continuously monitor error logs, performance, and user feedback, and iterate repeatedly.

:::tip[💡 Quick Tip]
Instead of waiting until you've "learned everything before starting," build a tiny finished product after each chapter: in Chapter 2, make a personal bio page; in Chapter 3, make it look good on mobile; in Chapter 4, add an interactive button; in Chapter 5, hook it up to a backend API. Piece by piece, you will build your first complete website before you even realize it.
:::

:::warning[⚠️ Common Mistake]
Falling into "tool anxiety": before writing even a single page, getting busy comparing ten frameworks, five editors, and various deployment platforms. Tools are means, not ends; solidify the four foundations—HTML, CSS, JavaScript, and HTTP—first. With a solid foundation, learning any framework later will take half the effort.
:::

:::example[📝 Example 1: Ordering Learning for a Project]
**Problem**: Xiao Zhi wants to build a "Book Notes Sharing Site" where users can browse articles, leave comments, and admins can log into a dashboard to publish posts. Using this chapter's roadmap, list the order of topics he should learn and explain why.

**Steps**:

1. Chapters 1–2: Plan the frontend, backend, and data division of labor, then write the structure of the article list and comment section using HTML.
2. Chapter 3: Use CSS to create a layout that looks good on both desktop and mobile.
3. Chapter 4: Use JavaScript to handle comment submission and asynchronous article loading.
4. Chapters 5–6: Build RESTful APIs for articles and comments, and store them in a database.
5. Chapter 7: Implement admin login and permissions so not just anyone can publish posts.
6. Chapters 8–10: Add tests, tune performance, and finally deploy live and bind a domain.

**Answer**: The order moves gradually from "visible structure" toward "invisible data and security." Each step builds on the previous one, making it both easy to pick up and easier to debug.
:::

:::example[📝 Example 2: Identifying Pre-Launch Omissions]
**Problem**: A-Ling uploads her website to a server and the page opens, but she wrote the database password directly inside the frontend file and didn't configure HTTPS. Point out the risk each practice brings and which stage on the roadmap should solve it.

**Steps**:

1. Password written in frontend: Anyone opening the page source code can see the credentials and connect directly to the database to steal or tamper with data. This belongs to Chapter 7 (Security) and Chapter 9 (Configuration Management)—it should be moved to a backend environment variable.
2. HTTPS not set up: Data can be intercepted or tampered with in transit, especially login passwords and personal info. This belongs to Chapters 9–10 (Deployment Preparation)—an encrypted connection should be enabled.

**Answer**: The two issues are "credential leak" and "insecure transmission." Both must be fixed during the pre-launch configuration and security check stage; you cannot consider a site finished just because "the page opens."
:::

:::quiz[🧠 Quiz 1-4]
**1. According to this chapter's roadmap, why is it recommended to learn HTML, CSS, and JavaScript before the backend?**
- [x] The frontend produces visible results, and backend APIs and data ultimately need to be rendered by the frontend
- [ ] Because the backend requires no prerequisite knowledge
- [ ] Because HTML is harder than the backend and should be tackled first

> Explanation: Building visible screens and interactions first builds momentum and gives you a clear receiving end when integrating APIs later.

**2. Which of the following does NOT belong in "launch" preparations?**
- [x] Posting the database password on the homepage announcement board for easy team viewing
- [ ] Moving secrets into environment variables
- [ ] Setting up a domain and HTTPS encrypted connection

> Explanation: Secrets must be separated from code and kept in the backend environment; posting credentials publicly is a severe security vulnerability.

**3. Which mindset best matches "from zero to launch"?**
- [x] Build small working products in stages, then gradually add data, security, and performance
- [ ] Wait until you have mastered every technology before writing your first line of code
- [ ] Launching is a one-time action; you never need to touch it again afterward

> Explanation: Websites still need monitoring and iteration after launch; progressing step by step and verifying as you go is the steadiest learning and development rhythm.
:::

:::try[🧪 Try It Yourself]
Open any website you use often and jot down a list as you browse: which contents are rendered by the frontend (text, images, buttons, layout)? Which actions clearly require communicating with the backend (logging in, searching, adding to cart, submitting forms)? Then press F12 to open the "Network" tab, refresh the page, and count how many requests the browser sent in total. Compare your observations with this chapter's "request–response" model and see how they match up.
:::

:::challenge[🔥 Challenge]
Imagine a website you want to build (e.g., recipe collection, reading log, event registration). Create a table listing: what pages it needs, what data each page displays, which data must be stored long-term, which actions require backend involvement, and what permission roles are needed. Then map it against the order of Chapters 1–10 to build an implementation plan where you "complete one small step per chapter."
:::

:::key[🔑 Key Terms]
**Frontend**: Runs in the browser; responsible for UI rendering and interaction. **Backend**: Runs on the server; responsible for business logic, validation, and permissions. **Database**: Stores data structurally over the long term. **Request / Response**: The back-and-forth communication between browser and server over HTTP. **HTTP (Hypertext Transfer Protocol)**: The foundational protocol for web data transfer. **DNS**: The system that translates URLs into server network addresses. **API (Application Programming Interface)**: The agreed-upon communication entry point between frontend and backend. **Version Control (Git)**: A tool for recording edit history, supporting collaboration, and rolling back changes. **Browser DevTools**: Built into the browser to inspect Elements, Console, and Network requests. **Deployment**: Putting code into an online environment to serve external users. **HTTPS**: Encrypted HTTP that protects data in transit. **Never Trust the Frontend**: Frontend checks are only for experience; critical validation must run on the backend.
:::

:::exam[🏆 Chapter 1 Exam]
**1. In a website, which layer is responsible for "how the screen looks and user interactions"?**
- [x] Frontend
- [ ] Backend
- [ ] Database

> Explanation: The frontend runs in the browser and is responsible for rendering content, layout, and responding to user actions.

**2. What is the primary communication protocol between the browser and the server?**
- [x] HTTP
- [ ] SQL
- [ ] Git

> Explanation: Both communicate requests and responses via HTTP; SQL is for database queries, and Git is for version control.

**3. What service translates a user's URL into a server's network address?**
- [x] DNS
- [ ] HTTPS
- [ ] API

> Explanation: DNS acts like a navigation system, resolving memorable domain names into connectable addresses.

**4. Which of the following is best handled by the database?**
- [x] Long-term storage of orders and member data
- [ ] Calculating a button's border radius
- [ ] Triggering an animation when clicked

> Explanation: The database's job is to reliably persist and query data; appearance and interaction belong to the frontend.

**5. Why can't "frontend validation" replace "backend validation"?**
- [x] Users can bypass the frontend and send requests directly, so critical rules must be re-checked on the backend
- [ ] The frontend cannot run any code
- [ ] The backend has no way to receive data

> Explanation: Frontend code and behavior can be manipulated, so validations involving security and integrity must be gated by the backend.

**6. Where should database connection credentials be stored?**
- [x] On the backend, managed via environment variables
- [ ] In frontend JavaScript files
- [ ] Inside visible comments on the webpage

> Explanation: Frontend source code is downloaded to the user's device, so any secret placed there becomes public.

**7. To observe "which requests are sent after clicking a button and what the backend returns," which DevTools tab should you use?**
- [x] Network
- [ ] Elements
- [ ] Storage

> Explanation: The Network tab records all HTTP round trips and is the key tool for verifying frontend-backend communication.

**8. What is the primary value Git provides in the development workflow?**
- [x] Recording version history, supporting rollbacks, and enabling multi-person collaboration
- [ ] Automatically generating website graphic designs
- [ ] Replacing the database for storing member data

> Explanation: Version control makes every change traceable and restorable, and helps handle merge conflicts.

**9. According to this chapter's roadmap, what should be handled in a later stage?**
- [x] Performance tuning, security hardening, and deployment
- [ ] Building page structure with HTML
- [ ] Creating basic layouts with CSS

> Explanation: Build visible, interactive features first, then gradually add security, testing, and launch preparations—an order that fits both learning and development logic.

**10. Which statement about "launching" is most accurate?**
- [x] It requires testing, secret separation, domain and HTTPS setup, plus continuous monitoring and iteration afterward
- [ ] As long as you upload the files to the server, everything is done
- [ ] After launching, you no longer need to care about errors or user feedback

> Explanation: Launching is the starting point of a series of preparations and ongoing maintenance, not a one-time action you can forget about.
:::
