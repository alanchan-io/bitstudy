---
title: 'GitHub Pages: Deploy Your Website for Free'
order: 7
level: 2
minutes: 24
summary: 'Learn what kind of website GitHub Pages can deploy, how to publish a static website from a repository, bind a custom domain and HTTPS, and troubleshoot common problems such as 404s, caching, and path capitalisation.'
---

:::note[📌 Chapter overview]
GitHub Pages is the free static website hosting service provided by GitHub: put files such as HTML, CSS, JavaScript, and images into a repository, and GitHub publishes them at a public address. This chapter explains where the boundary of a "static website" lies, the first steps of deployment, how to set up a custom domain and HTTPS, and the four most common reasons a website will not open.
:::

## 7-1 What Pages Is, and Which Websites It Suits

**GitHub Pages** publishes the files in a repository as a website. When a visitor opens the address, GitHub sends the files directly to their browser; you do not need to prepare your own server, or buy hosting space separately.

The key to understanding Pages is first distinguishing **static websites** from **dynamic websites**:

| | Static website | Dynamic website |
| --- | --- | --- |
| How content is produced | Files are written in advance, and every visitor sees the same thing | The server computes and produces it in real time after receiving a request |
| Common components | HTML, CSS, JavaScript, images | Back-end code plus a database |
| Examples | Personal homepages, portfolios, documentation sites, blogs | Member login, shopping carts, message-board back ends |
| Can Pages host it? | Yes | No |

So Pages suits:

- **Personal homepages and portfolios**: introducing yourself and showing project screenshots and links.
- **Project documentation sites**: publishing usage instructions and tutorial articles as web pages.
- **Event or course pages**: content that does not change often, where every visitor reads the same content.
- **Front-end mini-tools**: calculators, timers, and the like that compute purely in the browser, because the computation happens on the visitor's computer.

Conversely, as soon as a website needs "the server to remember data for it" — for example registering accounts, storing comments, or querying a database — Pages cannot do it, because it only sends out files and does not run your back-end code. Such needs require a different hosting service, or putting the back end elsewhere while the front end still uses Pages.

There are also a few practical boundaries to know:

1. **The content is public**: on the free plan, a Pages website usually comes from a public repository, and anyone can see the original files, so do not put private data in it.
2. **There are usage limits**: website size, monthly traffic, and the number of builds all have soft limits; it suits personal and documentation sites, not hosting large amounts of video or download files.
3. **It is not file backup space**: Pages is a place for publishing websites, and should not be used to store large amounts of files unrelated to the website.

Pages also has built-in support for static site generators such as **Jekyll**: you can write only Markdown, and GitHub converts it to HTML before publishing. If you already have ready-made HTML files, you can skip Jekyll entirely and publish directly.

:::tip[💡 Tip]
To judge whether a website can use Pages, ask just one question: "Is the content every visitor sees the same, with no need for the server to compute in real time?" If the answer is yes, Pages will usually work.
:::

:::example[📝 Example 1: Does this website suit Pages?]
**Question**: Of the following three websites, which suit deployment with GitHub Pages?
A. A personal homepage showing portfolio screenshots and a self-introduction
B. A forum requiring member registration, where you must log in before commenting
C. A mini-tool that converts units in real time in the browser

**Steps**:

1. A's content is written in advance and everyone sees the same thing; it is a typical static website.
2. B needs a server to store account and comment data; it is a dynamic website, and Pages cannot run a back end.
3. C's computation happens in the visitor's browser, and the server only needs to send out files, so it is still a static website.

**Answer**: A and C suit Pages; B needs a separate back-end service.
:::

:::example[📝 Example 2: Why can a blog live on Pages?]
**Question**: A blog frequently gains new articles and looks like a website that "changes," so why does it still suit Pages?

**Steps**:

1. Articles are written before publishing, and converted into fixed HTML files at publish time.
2. Every article a visitor reads is a page generated in advance, with no need for the server to query a database in real time.
3. When adding an article, you simply publish again; this is exactly the job of a static site generator.

**Answer**: Because the content is generated at publish time and reading it only involves sending out files, a blog is a static website.
:::

:::quiz[🧠 Quiz 7-1]
**1. What kind of website does GitHub Pages host?**
- [x] Static websites: files such as HTML, CSS, and JavaScript written in advance
- [ ] Dynamic websites that need a database
- [ ] Websites that can only be opened on your own computer

> Explanation: Pages only sends files to visitors and does not run back-end code, so it can only host static websites.

**2. Which of the following needs goes beyond what Pages can do?**
- [x] Letting visitors register accounts and storing the data in a database
- [ ] Showing a portfolio page
- [ ] Publishing project documentation

> Explanation: Registration and storing data need server-side code and a database, which Pages cannot provide.

**3. Why can a calculator tool that computes in the browser live on Pages?**
- [x] The computation happens in the visitor's browser, and the server only needs to send out files
- [ ] Because Pages helps run the calculation
- [ ] Because a calculator needs no files at all

> Explanation: JavaScript runs on the visitor's computer, and Pages only sends out the HTML and program files, fitting the definition of a static website.

**4. Regarding the public nature of a Pages website, which statement is correct?**
- [x] The content is public, and private data should not be put in it
- [ ] Only the repository owner can see it
- [ ] Visitors must log in to GitHub to browse it

> Explanation: A Pages website is a public website that anyone can browse, and the original files are usually visible too.
:::

## 7-2 Deploying Your First Website

Deploying a Pages website needs no tools installed. The process is: prepare the website files → put them in a repository → turn on Pages in the settings → wait for publishing to finish.

**Step 1: Prepare the entry file.** The website's root directory needs an `index.html`; it is the first page visitors see when they open the address. A minimal website can look like this:

```text
my-site/
├─ index.html
├─ style.css
└─ images/
   └─ logo.png
```

**Step 2: Put the files in a repository.** You can create a new repository, or use an existing project repository. Files can be added and edited directly on the GitHub web page, or pushed up from your computer (see earlier chapters for how to push).

**Step 3: Turn on Pages in the settings.** Go to the repository's **Settings → Pages**, and choose a source under "Build and deployment":

- **Deploy from a branch**: specify a branch and a folder (the root `/ (root)` or `/docs`). This suits cases where you already have ready-made HTML files.
- **GitHub Actions**: an automated workflow builds the site and then deploys it, suiting projects that need to "compile" the website first (covered in Chapter 8).

**Step 4: Wait for publishing and open the address.** After saving the settings, GitHub needs a little time to build; when it is done, the settings page shows the website address. Addresses come in two forms:

| Type | Repository name | Address form |
| --- | --- | --- |
| Personal (or organisation) website | Must be called `username.github.io` | `https://username.github.io/` |
| Project website | Any name, for example `my-site` | `https://username.github.io/my-site/` |

The difference between the two is only in the address: each account can have only one personal website, occupying the root of the domain; a project website can exist for every repository, with the repository name added after the address. This difference affects how file paths are written (explained in 7-4).

Afterwards, whenever you update the website, just modify the files in the repository and push; GitHub republishes automatically, with no need to go into the settings page again.

Choosing a source can be judged like this:

| Your situation | Recommended source |
| --- | --- |
| You already have ready-made HTML/CSS/JavaScript files | Deploy from a branch |
| You write content in Markdown and want GitHub to convert it into web pages | Deploy from a branch (built-in Jekyll) |
| Build commands must run first to produce the website files | GitHub Actions (Chapter 8) |
| The website files and the code are in the same repository | Choose the `/docs` folder as the branch source |

There is one more small detail: if your website does not need Jekyll processing (for example, file names start with an underscore, or you want to publish all files exactly as they are), you can put an empty `.nojekyll` file in the publishing directory to tell GitHub to skip Jekyll and publish directly. Conversely, if you write articles in Markdown, do not add this file; let Jekyll convert your articles into web pages for you.

You can also check the publishing status at any time: the repository's **Actions** tab shows the most recent deployment record, with a green tick for success and a red cross for failure; the Settings → Pages page shows the current website address and the last publishing time. If the address temporarily will not open after turning Pages on for the first time, wait a minute or two and refresh before rushing to change settings.

:::warning[⚠️ Common mistakes]
Naming a personal website's repository `my-homepage`, yet expecting it to appear at the `username.github.io` root. A personal website's repository name must be exactly `username.github.io` (with username replaced by your own account name); any other name makes it a project website, and the address will include the repository name.
:::

:::tip[💡 Tip]
When deploying for the first time, put in only a simple `index.html` first to confirm the process works, then gradually add styles and images. When something goes wrong, the smaller the scope, the easier it is to find the cause.
:::

:::example[📝 Example 1: What is my website address?]
**Question**: The account `mei` has two repositories, `mei.github.io` and `photo-notes`, and both have Pages turned on. What are their addresses?

**Steps**:

1. `mei.github.io` fits the personal website naming rule and occupies the root directory.
2. `photo-notes` is an ordinary repository, making it a project website, and its address includes the repository name.

**Answer**: The first is `https://mei.github.io/`, and the second is `https://mei.github.io/photo-notes/`.
:::

:::example[📝 Example 2: Which folder should be the source?]
**Question**: The root of Hua's repository holds code, and the website files are in the `docs/` folder, which contains an `index.html`. When turning on Pages, how should the branch and folder be chosen?

**Steps**:

1. Choose "Deploy from a branch" as the source.
2. Choose the branch where the website files live (usually `main`).
3. Choose the `/docs` folder, so GitHub treats `docs/` as the website root.

**Answer**: Choose the `main` branch and the `/docs` folder.
:::

:::quiz[🧠 Quiz 7-2]
**1. Which entry file does a website's root directory usually need?**
- [x] `index.html`
- [ ] `main.py`
- [ ] `README.txt`

> Explanation: When a visitor opens the address, the server sends the root directory's `index.html` by default.

**2. What must a personal website's repository be named?**
- [x] `username.github.io` (where username is your own account name)
- [ ] Any name will do
- [ ] `homepage`

> Explanation: Only a repository named `username.github.io` occupies the root of the personal domain.

**3. What form does the address of a project website `my-site` take?**
- [x] `https://username.github.io/my-site/`
- [ ] `https://my-site.github.io/`
- [ ] `https://github.com/my-site`

> Explanation: A project website's address adds the repository name after the personal domain.

**4. After updating the website, how do you republish it?**
- [x] Modify the repository files and push; GitHub republishes automatically
- [ ] Turn on the Pages settings again every time
- [ ] Email GitHub to apply for publishing

> Explanation: Pages watches the source branch for updates, and automatically builds and publishes a new version after you push.
:::

## 7-3 Custom Domains and HTTPS

`username.github.io` already works fine, but if you have your own domain (for example `example.com`), you can bind it to your Pages website to make the address easier to remember and more formal. The setup is split across two sides: **the DNS on the domain side** and **the settings on the GitHub side**; both must be completed.

First, meet **DNS**: it is the internet's "phone book," responsible for translating domain names into server locations. You modify DNS records in the control panel of the provider you bought the domain from, telling the world "this domain points here."

The binding steps are:

1. **Set the custom domain on GitHub**: go to the repository's **Settings → Pages → Custom domain**, enter your domain, and save. GitHub creates a `CNAME` file in the repository root recording this domain; do not delete it casually.
2. **Set DNS records at your domain provider**, choosing one of two options depending on the domain type:
   - **Subdomain** (such as `www.example.com` or `blog.example.com`): add a **CNAME record** pointing to `username.github.io`.
   - **Root domain** (such as `example.com` itself): add **A records** (and AAAA records if needed) pointing to the IP addresses published by GitHub Pages; use the current values from GitHub's official documentation, and do not fill them in from memory.
3. **Wait for DNS to take effect**: DNS changes need time to propagate everywhere, usually minutes to hours; during this time the website may work intermittently, which is normal.
4. **Turn on Enforce HTTPS**: once DNS takes effect, GitHub automatically applies for and installs a TLS certificate. When the certificate is ready, go back to the Pages settings and tick **Enforce HTTPS**; afterwards, visitors arriving via `http://` are automatically redirected to the encrypted `https://`.

There are two points to understand about HTTPS: first, the certificate is handled automatically by GitHub, and you do not need to buy or upload one yourself; second, applying for the certificate requires first confirming that the domain really points to GitHub, so the order cannot be reversed — before DNS takes effect, the HTTPS option may not be tickable or may show a warning, and what you should do then is wait and check DNS, not keep changing settings.

:::warning[⚠️ Common mistakes]
Entering the custom domain on GitHub but forgetting to set up DNS at the domain provider (or the other way round). If either side is missing, the website cannot be opened via the custom domain; when troubleshooting, confirm both sides are done first, before considering other problems.
:::

:::tip[💡 Tip]
It is a good idea to bind both the root domain and the `www` subdomain, and decide on one "official address" that the other redirects to automatically, so visitors arrive whichever they type, and search engines do not treat the same website as two.
:::

:::example[📝 Example 1: What record should a subdomain get?]
**Question**: Mei wants to bind `blog.example.com` to her Pages website (account `mei`). What kind of record should she add in DNS, and where should it point?

**Steps**:

1. `blog.example.com` is a subdomain, not a root domain.
2. Subdomains use a CNAME record pointing to the personal Pages domain.

**Answer**: Add a CNAME record with the name `blog`, pointing to `mei.github.io`; at the same time, enter `blog.example.com` in the GitHub Pages settings.
:::

:::example[📝 Example 2: The HTTPS option cannot be ticked]
**Question**: Hua has just bound a custom domain. The website opens via `http://`, but "Enforce HTTPS" cannot be ticked, and the page says a certificate is being applied for. What should he do?

**Steps**:

1. This means DNS is broadly correct, and GitHub is applying for a TLS certificate for the domain.
2. Applying for a certificate takes time; in the meantime, do not keep modifying DNS or domain settings.
3. Wait a while and return to the settings page; once the certificate is ready, it can be ticked.

**Answer**: Wait patiently for the certificate to be issued, then tick Enforce HTTPS; there is no need to buy a certificate yourself.
:::

:::quiz[🧠 Quiz 7-3]
**1. What role does DNS play when binding a domain?**
- [x] Pointing the domain name to the correct server location
- [ ] Storing the website files
- [ ] Encrypting website traffic

> Explanation: DNS is the internet's phone book, responsible for translating domain names into server locations.

**2. When binding a subdomain (such as `www.example.com`), what kind of DNS record should you add?**
- [x] A CNAME record pointing to `username.github.io`
- [ ] An A record pointing to your own computer
- [ ] No record is needed

> Explanation: A subdomain only needs a CNAME pointing to the personal Pages domain.

**3. Who handles the HTTPS certificate for a Pages website?**
- [x] GitHub applies for and installs it automatically
- [ ] You must buy one yourself and upload it
- [ ] It is generated by the visitor's browser

> Explanation: Once DNS takes effect, GitHub issues the certificate automatically; the user only needs to tick Enforce HTTPS.

**4. After binding a domain, the website temporarily will not open. What is the most common reason?**
- [x] The DNS change has not finished propagating yet, and you need to wait
- [ ] GitHub deleted the repository
- [ ] A domain must be in use for a year before it can be bound

> Explanation: DNS propagation takes minutes to hours, and unstable connections during that time are normal.
:::

## 7-4 Common Problems: 404s, Caching, Path Capitalisation, and Build Failures

When a website will not open or shows old content, do not panic. Pages problems mostly fall into four kinds, and checking them one by one usually solves it.

**1. 404 (page not found).** Common causes:

- There is no `index.html` in the root directory, or the file name is misspelled (for example `Index.html` or `index.htm`).
- The Pages source has the wrong branch or folder selected, so GitHub is publishing a different set of content.
- The address is typed wrong, or for a project website you forgot to add the repository name after the address.
- If you want a custom 404 page, put a `404.html` in the root directory; visitors arriving at a page that does not exist will see it.

**2. Caching (seeing an old version).** To speed things up, both GitHub and the browser temporarily store website files. Refreshing immediately after pushing an update may still show the old content. Wait a minute or two first, then confirm with a "hard refresh" (usually Ctrl+F5 or Cmd+Shift+R) or a private/incognito window; if the private window shows the new version, it is just your own browser's cache.

**3. Paths and capitalisation.** This is the most easily overlooked category:

- **Case sensitivity**: the Pages server distinguishes capitalisation, so when a file is called `Logo.PNG` and the web page writes `logo.png`, it will fail to load; yet testing locally (especially on Windows) may look fine.
- **The absolute path trap**: a project website's address includes the repository name, so hard-coding `/style.css` points to the domain root rather than the project directory, making styles disappear. Using a relative path such as `style.css` or `./style.css` is safest.
- **Avoid spaces and special characters in file names**: spaces must be encoded in an address, which easily goes wrong; file names in lowercase English with hyphens are the most reliable.

**4. Build failures.** If you use Jekyll or GitHub Actions to build, the site is "built" once before publishing, and if the build fails the website does not update (the old version stays online). To troubleshoot: go to the repository's **Actions** tab, look at the most recent run record, and open the failed step to read the error message; common causes are Markdown syntax errors, configuration file format errors, or file encoding problems. Fix it and push again.

:::warning[⚠️ Common mistakes]
Opening the web page locally on Windows works fine, but after deploying to Pages the images are broken. This is usually inconsistent file-name capitalisation (for example, the file is `Photo.jpg` and the web page writes `photo.jpg`). Using all-lowercase file names consistently avoids this kind of problem.
:::

:::try[🧪 Try it]
1. Create a repository (or use an existing project repository), and add a simple `index.html` in the root directory with a heading and a paragraph introducing yourself.
2. Go to Settings → Pages, choose "Deploy from a branch" as the source, `main` as the branch, and `/ (root)` as the folder; save and wait for publishing.
3. Open the address shown on the settings page and confirm the page displays correctly.
4. Modify the text in `index.html` and push; wait a minute or two, then hard-refresh and observe whether the update appears.
5. Deliberately add a path that does not exist after the address (for example `/no-such-page`) and see what the 404 page looks like.
:::

:::challenge[🔥 Challenge]
1. Add a custom `404.html` error page to your website, including a link back to the homepage, and verify that it appears when visiting a page that does not exist.
2. Move the website into a `docs/` folder, adjust the Pages source settings, and confirm the website still opens normally; think about it — in what situations is putting the website in `docs/` more suitable than putting it in the root directory?
3. Check all the image and stylesheet paths in your website: are there absolute paths, inconsistent capitalisation, or file names containing spaces? Fix them one by one into relative paths and all-lowercase file names.
:::

:::key[🔑 Key terms]
**GitHub Pages**: the free static website hosting service provided by GitHub. **Static website**: a website whose content is written in advance, where every visitor sees the same files. **Dynamic website**: a website computed in real time by a server, usually needing a database. **`index.html`**: the entry file in a website's root directory. **Personal website**: a website whose repository is named `username.github.io`, occupying the root of the domain. **Project website**: a website whose address includes the repository name. **Jekyll**: the static site generator with built-in support in GitHub Pages. **DNS**: the system that translates domain names into server locations. **CNAME record**: a DNS record pointing a subdomain to another domain name. **A record**: a DNS record pointing a root domain to an IP address. **Enforce HTTPS**: the setting that forces visitors to use an encrypted connection. **Cache**: a mechanism that temporarily stores files to speed up loading, which may make you see an old version. **404**: the error status when the requested page cannot be found.
:::

:::example[📝 Example 1: Images broken on Pages]
**Question**: After Hua's project website is deployed, the text is fine but all the images are broken. Checking reveals the image file is named `Cat.jpg` while the web page writes `cat.jpg`; the stylesheet uses `/style.css`. What are the two problems?

**Steps**:

1. Inconsistent file-name capitalisation: the server distinguishes capitalisation, so `cat.jpg` cannot find `Cat.jpg`.
2. `/style.css` is an absolute path pointing to the domain root; a project website's files live under `/repository-name/`, so it fails to load.

**Answer**: Make the file name and its reference consistently lowercase, and change the stylesheet path to the relative path `style.css`.
:::

:::example[📝 Example 2: Updated, but the new version is not visible]
**Question**: Mei pushed a new version of the homepage and refreshed immediately, but still saw the old content. She opened it in a private window and saw the new version. What does this mean, and what should she do?

**Steps**:

1. A private window has no old cache, so seeing the new version means deployment succeeded.
2. Seeing the old version in a normal window means the browser cache has not updated yet.
3. A hard refresh, or waiting for the cache to expire, is enough; there is no need to push repeatedly.

**Answer**: Deployment is fine; it is the browser cache. A hard refresh will show the new version.
:::

:::quiz[🧠 Quiz 7-4]
**1. A Pages website shows a 404. What should you check first?**
- [x] Whether the root directory has a correctly named `index.html`, and whether the source branch and folder are chosen correctly
- [ ] The computer's screen brightness
- [ ] The GitHub account's avatar

> Explanation: A missing entry file or a wrongly chosen source are the two most common causes of a 404.

**2. You see old content immediately after pushing an update. What is the most likely reason?**
- [x] The cache has not updated yet; waiting or hard-refreshing is enough
- [ ] The repository has been deleted
- [ ] The website was changed by someone else

> Explanation: Both GitHub and the browser temporarily store files, and a new version needs a little time to take full effect.

**3. Why is an absolute path such as `/style.css` not recommended for a project website?**
- [x] It points to the domain root, while the project files live under the repository name in the path
- [ ] Absolute paths make a website ten times slower
- [ ] Browsers do not support slashes

> Explanation: A project website's address includes the repository name, so an absolute path looks in the wrong place; relative paths are safest.

**4. When a build fails, where should you look for the error message?**
- [x] The repository's Actions tab, opening the failed run record
- [ ] The introduction on your personal profile page
- [ ] The visitor's browser settings

> Explanation: Build records are in the Actions tab, and the error message will point to which file or step went wrong.
:::

:::exam[🏆 Final exam: Chapter 7]
**1. What kind of website does GitHub Pages suit deploying?**
- [x] Static websites
- [ ] A membership system needing a database
- [ ] Websites needing real-time server computation

> Explanation: Pages only sends out files written in advance, suiting static websites.

**2. Which of the following is an example of a static website?**
- [x] A portfolio page
- [ ] A shopping cart checkout system
- [ ] A real-time chat room back end

> Explanation: A portfolio's content is written in advance and everyone sees the same thing; it is a static website.

**3. What is the entry file in a website's root directory usually called?**
- [x] `index.html`
- [ ] `home.txt`
- [ ] `start.py`

> Explanation: When a visitor opens the address, the root directory's `index.html` is sent by default.

**4. What must a personal website's repository be named?**
- [x] `username.github.io`
- [ ] `my-website`
- [ ] `homepage`

> Explanation: Only this naming occupies the root of the personal domain.

**5. After the account `mei`'s repository `notes` turns on Pages, what is its address?**
- [x] `https://mei.github.io/notes/`
- [ ] `https://notes.github.io/`
- [ ] `https://github.com/mei/notes/pages`

> Explanation: A project website's address is the personal domain plus the repository name.

**6. When choosing "Deploy from a branch" in Settings → Pages, what must you specify?**
- [x] The branch and folder (the root or `/docs`)
- [ ] A visitor list
- [ ] The website's selling price

> Explanation: You must tell GitHub which folder of which branch to publish the website from.

**7. When binding the subdomain `www.example.com`, what should DNS add?**
- [x] A CNAME record pointing to `username.github.io`
- [ ] An A record pointing to your own computer
- [ ] No record is needed

> Explanation: A subdomain uses a CNAME pointing to the personal Pages domain.

**8. Regarding HTTPS on Pages, which statement is correct?**
- [x] The certificate is applied for automatically by GitHub, after which Enforce HTTPS can be ticked
- [ ] You must buy a certificate yourself and upload it
- [ ] Pages websites cannot use HTTPS

> Explanation: Once DNS takes effect, GitHub issues the certificate automatically; the user only needs to turn on forced HTTPS.

**9. After deployment, images are broken but look fine locally. What is the most likely reason?**
- [x] The file-name capitalisation does not match the reference in the web page
- [ ] The images are too beautiful
- [ ] The browser does not support images

> Explanation: The server distinguishes capitalisation, while your computer (especially Windows) may not.

**10. After updating a website you see old content. What is the correct way to handle it?**
- [x] Wait a moment and hard-refresh, or confirm with a private window
- [ ] Immediately delete the repository and rebuild it
- [ ] Push ten times in a row

> Explanation: This is usually a caching problem; waiting and hard-refreshing are enough to confirm the new version.
:::
