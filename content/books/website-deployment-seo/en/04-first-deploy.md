---
title: 'First deployment: Git and CI/CD'
order: 4
level: 2
minutes: 24
summary: 'Put the website into Git, connect it to automated deployment, and learn about environment variables, preview environment, and one-click rollback.'
---

:::note[📌 Chapter Focus]
Manual FTP upload is most likely to miss files and add the wrong version. Use Git to trigger automatic deployment. Every time you go online, it is recorded, reproducible, and reversible.
:::

## 4-1 Put the website into a Git repository

The first step is to make the local folder a trackable repository:

```bash
git init
git add .
git commit -m "Initial site"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

Used with `.gitignore` to exclude things that should not be uploaded: `node_modules/`, `.env`, `dist/` (if rebuilt by CI), `*.log`, local keys.

:::warning[⚠️ Common Mistake]
Commit `.env` and the private key into the public warehouse, or upload `node_modules` to increase the warehouse size to hundreds of MB. Use `git status` to check the archive list before submitting.
:::

:::example[📝 Example 1：Create a secure .gitignore]
**Question:** For an Astro project to be pushed to public GitHub, write down at least five items that should be excluded.

**Steps:**

1. `node_modules/` (can be rebuilt by npm install).
2. `.env`, `.env.local` (including confidential).
3. `dist/`, `.astro/` (build products and cache).
4. `*.log`, `*.pem`, `id_rsa`.

**Answer:** The above are excluded; only source code, configuration templates and content are submitted.
:::

:::example[📝 Example 2：Check upcoming submissions]
**Question:** What should I do if I see `api-key.txt` and `.env` after executing `git status`?

**Steps:**

1. Stop first, don't commit.
2. Add two gears to `.gitignore` and remove tracking if necessary `git rm --cached`.
3. If it has been pushed to the remote end, the key must be replaced immediately and the history must be cleared. You cannot just delete the files.

**Answer:** First block submissions and rotate potentially compromised keys.
:::

:::try[🧪 Try It]
Initialize an existing website folder as a Git repository, create `.gitignore` and push it to the remote end, confirming that there are no secrets in the source code visible on the web page.
:::

:::key[🔑 Key Terms]
**Git **: A decentralized version control system that records every change.**`.gitignore`**: Specify file rules that are not included in version control.** commit **: A snapshot with a single version of the message.
:::

:::quiz[🧠 Quick Quiz 4-1]
**1. Which file should not be committed to the public repository?**
- [ ] index.html
- [x] .env (contains real key)
- [ ] style.css
- [ ] README.md

> Explanation: Environment files containing secrets must be excluded.

**2. What is the reason why `node_modules/` usually does not enter the repository?**
- [ ] cannot read
- [x] Can be rebuilt by locking the kit and is bulky
- [ ] No JavaScript
- [ ] will be automatically encrypted

> Explanation: Keep `package-lock.json` to reproduce the installation.

**3. What is the function of `git commit`?**
- [ ] Upload to server
- [x] Create a traceable version snapshot locally
- [ ] Deploy to CDN
- [ ] Set up DNS

> Explanation: Push will send the commit to the remote end.
:::

## 4-2 Automated deployment: push and go online

**CI/CD** (Continuous Integration/Continuous Deployment) makes "push to main → automatic testing and construction → automatic release" a fixed process:

```text
git push main
   → 平臺偵測到新 commit
   → npm install && npm run build
   → 上傳 dist/ 到 CDN 邊緣節點
   → 上線完成（通常 30–120 秒）
```

Taking GitHub Actions as an example, in the workflow, specify the Node version, cache dependent packages, perform construction and inspection, and then deploy. The advantage is that **no one (including you in the future) does not have to remember the manual steps **, and each release has a corresponding commit, so problems can be rolled back accurately.

:::example[📝 Example 1：Design a deployment pipeline]
**Question:** An Astro static station, I hope to automatically perform content inspection and construction and publish it when pushing to main. List pipeline steps.

**Steps:**

1. Checkout the source code and set Node 22.
2. `npm ci` is installed according to the lock file, and `python scripts/validate-content.py` checks the content.
3. `npm run build` produces `dist/`, and then uploads it to the Pages/Pages environment.

**Answer:** Check → Build → Release. If any step fails, it will stop. Bad versions will not be pushed online.
:::

:::example[📝 Example 2：Prevent bad versions from being launched online]
**Question:** Someone submits a page of corrupted Markdown that causes the build to fail. What happens to the platform?

**Steps:**

1. CI fails during the build phase and will not overwrite the existing online version.
2. The old version will continue to provide services and visitors will not be affected.
3. The developer receives the notification and can push it after correcting it.

**Answer:** Automated pipelines are both an acceleration and a safety net before going online.
:::

:::try[🧪 Try It]
Set up the simplest automatic deployment process for your project, deliberately push a small change, and confirm the complete path and time taken from commit to online effect.
:::

:::key[🔑 Key Terms]
**CI/CD **: Automated integration and deployment process.** Build **: The process of converting source code into a releasable file.** Reproducibility **: The ability of the same commit to produce the same results.
:::

:::quiz[🧠 Quick Quiz 4-2]
**1. What is the main benefit of push i.e. deployment?**
- [ ] No domain name required
- [x] Reproducible, versioned, and reduced human error
- [ ] Automatically write content
- [ ] No HTTPS

> Explanation: Each release corresponds to a clear commit, making it easy to track and roll back.

**2. What is the ideal behavior when CI fails to build?**
- [ ] Still covers the online version
- [x] Stop publishing and keep existing available versions
- [ ] Delete database
- [ ] Restart the server

> Explanation: Failure early protects online services.

**3. Why is it recommended to use `npm ci` instead of `npm install` for CI?**
- [x] Faster and strictly based on lock file installation, the results are reproducible
- [ ] Can automatically fix loopholes
- [ ] No need for Node
- [ ] No need for package.json

> Explanation: `npm ci` is based on the lock file only and is suitable for automated environments.
:::

## 4-3 Environment variables, preview environment and rollback

The official and test environments should be separated, relying on **environment variables** to inject differences (such as API URLs, analysis IDs, keys) and never hard-coded in the program code.

| Environment | Trigger conditions | Purpose |
| --- | --- | --- |
| Local | `npm run dev` | Development and debugging |
| Preview | Pull Request | Let colleagues review the actual screen before going online |
| Official (Production) | push to main | to real visitors |

**Rollback** needs to be designed in advance: Static hosting can usually choose the last successful deployment version to be restored with one click; if it involves changes to the database structure, it needs to be paired with forward-compatible Migration (see "Database Advanced").

:::example[📝 Example 1：Use preview environment review]
**Question:** The designer has modified the color of the homepage and opened a Pull Request. How to confirm it without affecting the official website?

**Steps:**

1. The platform automatically creates an independent preview URL for the PR.
2. The reviewer confirms the layout and mobile device display at the preview URL.
3. The formal deployment is triggered only after merging into main.

**Answer:** Pull Request → Preview environment → Review and approval → Merge → Officially launched.
:::

:::example[📝 Example 2：After going online, I find that the homepage is broken. How to roll back?]
**Question:** The navigation bar of the new version just released overlaps on the mobile phone. How to restore it as quickly as possible?

**Steps:**

1. Select the last successfully deployed version to restore (or `git revert` and push) in the hosting backend.
2. Confirm that the CDN cache has been updated, verify with Incognito Window.
3. Document the root cause and add -responsive tests to avoid recurrence.

**Answer:** Prioritize restoring to the last known good version, then repair and test.
:::

:::try[🧪 Try It]
Create a preview deployment on the hosting platform, and practice "reverting to the previous version" once, taking note of the time required.
:::

:::key[🔑 Key Terms]
**Environment variables **: Injection values that differentiate between development and official settings.** Preview environment **: A temporary website built for each PR.** Rollback **: Restore a service to its last known good version.
:::

:::quiz[🧠 Quick Quiz 4-3]
**1. What is the preview environment usually triggered by?**
- [ ] Manual FTP
- [x] Pull Request or branch push
- [ ] DNS query
- [ ] User fills in form

> Explanation: Let reviewers see it in action before merging.

**2. How should differences between production and test environments be managed?**
- [ ] Change the code and change it back
- [x] environmental variables
- [ ] Just change the domain name
- [ ] Manually change database

> Explanation: The same code but different settings are the least likely to make mistakes.

**3. What is the fastest safe way to roll back?**
- [ ] Rewrite a new version
- [x] Revert to the last successfully deployed version
- [ ] Turn off domain name
- [ ] Empty CDN

> Explanation: A known good version can restore service immediately.
:::

:::challenge[🔥 Challenge]
Establish a complete Git and CI/CD process for your website: warehouse structure, `.gitignore`, branch strategy, automatic inspection and construction, environment variable management, preview deployment and recovery drills.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| GitHub Actions | Automated inspection and deployment | Free quota | GitHub preferred project |
| Cloudflare Pages / Netlify | Git linkage + preview deployment | Free quota | Quick launch of static site |
| `git revert` | Safely undo pushed commits | Built-in | Official branch rollback |
| Doppler / Infisical | Environment variables and key synchronization | Free/Paid | Multi-environment management |
:::

:::exam[🏆 Chapter Exam：Chapter 4]
**1. What is the effect of `.gitignore` in Git?**
- [ ] Compressed archive
- [x] Tell Git to ignore files that match rules
- [ ] Automatic encryption
- [ ] Speed up DNS

> Explanation: Prevent secrets and build products from being accidentally entered into the repository.

**2. What does CD in CI/CD usually mean?**
- [x] Content Delivery or Continuous Deployment
- [ ] Cookie Data
- [ ] Crypto Digest
- [ ] Cache Disable

> Explanation: Often refers to continuous deployment/delivery, which automatically puts the version that passes the inspection online.

**3. What is the main benefit of having an explicit commit for each deployment?**
- [ ] Same font
- [x] Track changes and accurately roll back
- [ ] Traffic becomes larger
- [ ] Automatic backup

> Explanation: Only by knowing which version is running online can you quickly locate and restore it.

**4. Where should the API key for the official environment be placed?**
- [ ] Front-end HTML
- [x] Platform encryption environment variables/key management
- [ ] README
- [ ] public repo

> Explanation: Secrets visible on the front end equal publicity.

**5. What is the main value of the preview environment?**
- [ ] Replace the official website
- [x] Verify Actual screen and functions before merging
- [ ] increase traffic
- [ ] Provincial domain name

> Explanation: Reduce the probability of bad versions entering the official website.

**6. What would be a good CI setup if deployment fails?**
- [ ] Overwrite old version
- [x] Keep existing online versions and send notifications
- [ ] Delete Git
- [ ] Automatically change DNS

> Explanation: Avoid bringing problems to visitors.

**7. When rolling back changes to the database structure, should we pay special attention?**
- [x] Data may be incompatible with older versions of the program
- [ ] DNS will be repaired automatically
- [ ] HTTPS will fail
- [ ] The cache will disappear

> Explanation: A forward-compatible migration design is required.

**8. What is the difference between `git revert` and `git reset --hard`?**
- [ ] exactly the same
- [x] revert adds an offset commit, suitable for shared branches
- [ ] reset is safer
- [ ] revert will delete the remote end

> Explanation: The pushed history should be modified with revert to avoid rewriting other people's history.

**9. Why does CI recommend fixing Node/Python versions?**
- [x] Avoid environmental differences causing "this machine can work, but CI can't"
- [ ] Make fonts look good
- [ ] speed up hard drive
- [ ] No lock file required

> Explanation: A reproducible execution environment is the basis for stable deployment.

**10. What are the most common reasons for "It works locally but not online"?**
- [ ] Environment variables are not set
- [ ] Path case differences (Linux distinction)
- [ ] Dependency versions are different
- [x] Browser brand logo is different

> Explanation: The first three are common environmental differences.
:::
