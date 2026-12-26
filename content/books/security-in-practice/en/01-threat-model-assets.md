---
title: 'Inventory assets and threat models: Know what to protect first'
order: 1
level: 2
minutes: 20
summary: 'Make a list of the accounts, devices, and data you really need to protect, use STRIDE and attack surfaces to identify risks, and prioritize by likelihood times impact.'
---

:::note[📌 Chapter Focus]
Information security is not the end of buying a set of software, but first figuring out "what is most important, who will attack how, and which one to defend against first." This chapter establishes the basis for all subsequent actions.
:::

## 1-1 Start by making a list of what you really want to protect

An **asset** is anything of value to you or your organization that would cause harm if lost or compromised. When taking inventory, don’t just look at the hardware:

| Categories | Examples | Consequences of leakage or loss |
| --- | --- | --- |
| Accounts and credentials | Main mailbox, online banking, password manager, API key | Impersonation, transfer, chain login to other services |
| Personal information | ID number, medical records, photos, private conversations | Fraud, extortion, loss of privacy |
| Devices | Laptops, mobile phones, routers, NAS | Data is taken away and becomes a springboard |
| Business information | Customer list, contracts, source code, financial statements | Business losses, legal liability |
| Reputation and availability | Websites, brand accounts, backups | Service outages, trust breakdown |

First mark the "importance (high/medium/low)" and "storage location" of each asset. You will find that the most expensive equipment is often not the most expensive device, but the **main mailbox and password manager** - they can reset almost all other accounts.

:::example[📝 Example 1：Find the assets with the highest chain risk]
**Question:** Xiaomei has 40 accounts, of which Gmail, the main one, can be used to reset passwords for 35 other services. If time is limited, which one should be protected first?

**Steps:**

1. The main mailbox is the central hub for "reset password".
2. Compromising it would be equivalent to indirectly gaining access to a large number of accounts.
3. Therefore, you should first set up the strongest password, passkey and multi-factor authentication for your mailbox.

**Answer:** Prioritize protecting your main mailbox, followed by password managers and online banking.
:::

:::example[📝 Example 2：Taking inventory of overlooked assets]
**Question:** What assets are often overlooked by a two-person studio, but could cause significant damage if leaked?

**Steps:**

1. Customer contracts and invoices placed in shared folders.
2. API key written in code or spreadsheet.
3. Log in with the domain administrator using a social account that only the boss knows.

**Answer:** Intangible assets (keys, domain management rights, customer data) are often more critical than hardware and must be inventoried together.
:::

:::try[🧪 Try It]
List your top ten digital assets, mark their storage location and importance, and circle three items that will affect other assets if lost.
:::

:::key[🔑 Key Terms]
**Assets **: Objects that are valuable and need to be protected, including accounts, data, devices, and services.** Chain risk **: The risk that after a single account is compromised, the attacker will be able to obtain other resources laterally.** Inventory **: A systematic list of assets and locations.
:::

:::quiz[🧠 Quick Quiz 1-1]
**1. In most people’s information security inventory, what should be the most priority to protect?**
- [ ] mouse
- [x] Main mailbox and password manager
- [ ] screen protector
- [ ] printer

> Explanation: Main mailboxes and password managers can reset other accounts, with the highest chain risk.

**2. Which of the following is an "intangible asset"?**
- [ ] Laptop
- [x] API key
- [ ] hard drive
- [ ] router

> Explanation: API keys do not occupy hardware space, but can directly access data and services.

**3. When taking stock of assets, what else should be recorded in addition to “what is it?”**
- [x] Storage location and importance
- [ ] Purchase invoice color
- [ ] Shell material
- [ ] Packing size

> Explanation: Only by knowing where the data is and how important is it can we prioritize protection.
:::

## 1-2 Thinking about risk with STRIDE and attack surfaces

**Threat model** is to systematically ask: "Who might attack, where they come from, and what they want to achieve."** STRIDE** proposed by Microsoft is a useful checking framework:

| Letters | Threats | Vernacular Examples |
| --- | --- | --- |
| S | Spoofing | Pretending to be your friend and sending messages to borrow money |
| T | Tampering | Modifying the transfer amount or contract content |
| R | Repudiation Deny | Claim that "I did not place the order" and there is no record |
| I | Information disclosure Data leakage | Personal information or private photos are disclosed |
| D | Denial of service Service interruption | Ransomware or traffic attacks paralyze the website |
| E | Elevation of privilege | Obtain administrator rights for a general account |

The **attack surface** is all possible entry points: login pages, leaked passwords, public Wi-Fi, third-party app authorization, old software vulnerabilities, and community engineering. Every additional entrance means one more place to take care of.

:::example[📝 Example 1：Check login functionality with STRIDE]
**Question:** When a member logs into the system, please use STRIDE to list at least one possible threat each.

**Steps:**

1. S: The phishing page pretends to be a login page to deceive passwords.
2. T: Intercept and modify requests during transmission; I: Database leakage account password.
3. D: A large number of login requests brought down the service; E: Exploiting a vulnerability to obtain administrator rights; R: Lack of login logs and unable to prove it.

**Answer:** Taking inventory item by item according to S/T/R/I/D/E can avoid only thinking about "stolen passwords" and missing other aspects.
:::

:::example[📝 Example 2：Reduce attack surface]
**Question:** The small company puts all internal files into a publicly linked cloud folder and shares it with twenty vendors. How to reduce the attack surface?

**Steps:**

1. Recover unnecessary sharing permissions and adopt individual authorizations and validity periods.
2. Change the public link to require login and enable access records.
3. Smart files are saved in a separate space and encryption and retention periods are set.

**Answer:** Reducing accessible entries and excessive permissions is the most direct and effective way to reduce risks.
:::

:::try[🧪 Try It]
Pick a service you use every day (such as online banking or cloud disk), use STRIDE to list one of the six types of threats, and write down the current protections.
:::

:::key[🔑 Key Terms]
**Threat Model **: A structured approach to analyzing attackers, entry points, and impacts.** STRIDE **: Covers six types of threats: impersonation, tampering, denial, information leakage, blocking and privilege escalation.** Attack Surface **: The sum of all entry points accessible to an attacker.
:::

:::quiz[🧠 Quick Quiz 1-2]
**1. What kind of threat does the S in STRIDE represent?**
- [ ] service interruption
- [x] Spoofing
- [ ] Data leakage
- [ ] Privilege escalation

> Explanation: S is for Spoofing, pretending to be someone else.

**2. What does "Unable to prove who performed the operation" correspond to STRIDE?**
- [x] R (Repudiation, denial)
- [ ] D (blocking)
- [ ] I (leaked)
- [ ] T (tampering)

> Explanation: The lack of auditable records allows perpetrators to deny.

**3. What is the most direct way to reduce the attack surface?**
- [ ] Add more login portals
- [x] Remove unnecessary entries and excessive permissions
- [ ] Close all logs
- [ ] Shared administrator account

> Explanation: One less entrance means one less breach to defend.
:::

## 1-3 Risk Rating: Likelihood times Impact

Not all risks are worthy of immediate attention. Prioritize using a simple two-dimensional ranking:

**Risk = Possibility × Impact**

| Likelihood/Impact | Low | Medium | High |
| --- | --- | --- | --- |
| High | Medium | High | Very High (process immediately) |
| Medium | Low | Medium | High |
| Low | Low | Low | Medium |

There are four options for handling risks:**Avoid** (do not engage in high-risk behaviors),** reduce** (add MFA, encryption, backup),** transfer** (insure, hand over to trusted custody),** Accept** (clearly record the reasons when the impact is extremely low and the cost is too high).

:::tip[💡 Tip]
"Extremely high" usually has two characteristics:**high probability of occurrence** (such as reusing passwords everywhere) and ** high impact** (such as main mailbox). Investing time in solving this grid first has a much higher return rate than studying difficult but rarely used attacks.
:::

:::example[📝 Example 1：Rank two risks]
**Question:** Risk A: Passwords are reused everywhere and may be used for credential stuffing (high likelihood, high impact); Risk B: The notebook casing is scratched (medium likelihood, low impact). Which one to deal with first?

**Steps:**

1. A falls on "Extremely High": Password leaks will affect multiple accounts in a chain.
2. B falls in "Low": it only affects appearance and does not involve data security.
3. First change the unique password for the main account and enable MFA and password manager.

**Answer:** A is processed first; B is acceptable or ignored.
:::

:::example[📝 Example 2：Choose risk management method]
**Question:** The cost of maintaining physical servers yourself to prevent hardware failures is much higher than entrusting them to trusted cloud hosting. What disposals can be considered?

**Steps:**

1. Transfer: The cloud provider is responsible for the hardware and computer room, and the contract is signed to confirm the SLA.
2. Reduced: Regardless of hosting or not, you still do your own off-site backup.
3. Avoid: No more self-built computer rooms; Accept: Keep a small number of non-critical test machines.

**Answer:** The main approach is transfer + reduction, rather than shouldering all risks.
:::

:::try[🧪 Try It]
Take the three chain assets listed in the previous section, estimate the likelihood and impact of each, and schedule three specific actions to be completed this week.
:::

:::key[🔑 Key Terms]
**Risk Rating **: Assess priorities based on likelihood and impact.** Risk treatment **: Decisions to avoid, reduce, transfer, or accept risk.** Residual risk **: The risk that remains after protection has been implemented and needs to be explicitly accepted or monitored.
:::

:::quiz[🧠 Quick Quiz 1-3]
**1. What are the two main dimensions of risk rating?**
- [ ] Price and color
- [x] Possibility and impact
- [ ] year and month
- [ ] Number of words and lines

> Explanation: Likelihood × Impact is the most intuitive way to judge priorities.

**2. What kind of solution is encrypting data to reduce leakage damage?**
- [ ] avoid
- [x] lower
- [ ] transfer
- [ ] accept

> Explanation: Encryption reduces the actual impact of a leak and is a risk reduction.

**3. Will the hardware and computer room responsibilities be handed over to a trusted cloud provider?**
- [x] transfer
- [ ] accept
- [ ] Deny
- [ ] ignore

> Explanation: Transfer part of the risk to suppliers through contracts and services.
:::

:::challenge[🔥 Challenge]
Make a one-page security plan for your personal digital life: list the top five critical assets, use STRIDE to identify one major threat each, rank them by likelihood × impact, and write down three actionable actions for this week, this month, and this quarter.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| OWASP Threat Dragon | Graphical threat modeling | Free and open source | Team learning STRIDE |
| Spreadsheet/note-taking tool | Asset list and risk rating | Free | Personal choice for getting started |
| Microsoft Attack Surface Analyzer | Scan for system configuration changes | Free | Advanced device inventory |
:::

:::exam[🏆 Chapter Exam：Chapter 1]
**1. Which of the following is most appropriate as the primary asset to protect?**
- [ ] screen sticker
- [x] Main mailbox that can be used to reset all accounts
- [ ] keyboard
- [ ] mouse pad

> Explanation: Main mailboxes have the highest chain risk.

**2. What does E in STRIDE stand for?**
- [ ] Encryption
- [x] Elevation of privilege
- [ ] Email
- [ ] Terminal

> Explanation: E stands for Elevation of privilege, obtaining higher privileges.

**3. What is the attack surface?**
- [ ] Network bandwidth
- [x] All entry points accessible to attackers
- [ ] screen area
- [ ] Hard drive capacity

> Explanation: The more entrances there are, the more points need to be defended.

**4. In risk assessment, what are “low likelihood but extremely high impact” events?**
- [ ] completely ignore
- [x] There should still be basic protection and contingency plans
- [ ] Must be dealt with first
- [ ] regarded as impossible

> Explanation: Low-probability and high-impact events (such as major data leaks) still require basic protection and preparedness plans.

**5. Regularly replace unnecessary third-party app authorizations, mainly in?**
- [ ]  increase attack surface
- [x] Reduce attack surface
- [ ] Change font
- [ ] Add routine

> Explanation: Removing unnecessary authorizations reduces entry points.

**6. Is one of the four risk treatment options not included?**
- [ ] avoid
- [ ] lower
- [ ] transfer
- [x] Conceal

> Explanation: Concealing is not a legitimate risk management, but will increase the damage and legal liability.

**7. What is the correct way to "accept risk"?**
- [ ] Remember nothing
- [x] Once impacts and costs are understood, clearly documented and continuously monitored
- [ ] Pretend it didn't happen
- [ ] Shift the responsibility to colleagues

> Explanation: Acceptance should be an evaluated decision, not ignorance or avoidance.

**8. The lack of operation logs makes it difficult to hold accountable after an incident. What does it correspond to STRIDE?**
- [x] Repudiation
- [ ] Tampering
- [ ] Blocking (DoS)
- [ ] Spoofing

> Explanation: The absence of records to prove is a denial of the threat.

**9. Which action reduces both "likelihood" and "impact"?**
- [ ] buy new mouse
- [x] Enable a pass key for the main mailbox and make an encrypted backup
- [ ] Change tablecloths
- [ ] Add tag

> Explanation: The pass key reduces the chance of being phished/leaked, and the backup reduces damage, a two-pronged approach.

**10. When is the best time to do threat modeling?**
- [ ] Do it after the accident
- [x] Before and during the design and introduction of new services
- [ ] never needed
- [ ] only five minutes left

> Explanation: Ex ante modeling can identify structural weaknesses early and at minimal cost.
:::
