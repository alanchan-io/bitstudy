---
title: 'Multi-Agent Collaboration: Division of Labor and Handoffs'
order: 7
level: 3
minutes: 24
summary: 'Starting from the limits of a single agent, this chapter explains when to split a task across multiple agents, introduces the division of labor among research, writing, and review, compares message passing, shared state, and handoffs, and identifies conflicts, duplication, and coordination overhead.'
---

:::note[📌 Chapter Highlights]
So far we have been refining "one" agent: giving it a goal, tools, memory, and guardrails. But real work is often more than one pair of hands can handle — writing a market report requires verifying data first, then drafting, and then having someone catch mistakes; moreover, each stage needs different tools and permissions. This chapter covers **multi-agent collaboration**: first breaking a task among several specialized roles, then having them hand off reliable work. You will learn "when splitting is actually worthwhile," "how to divide labor without friction," "how to pass messages without losing fidelity," and the most commonly underestimated cost — coordination itself is a cost. By the end, you will understand that more agents do not automatically mean more capability; only a well-designed division of labor adds value.
:::

## 7-1 Why Do We Need Multiple Agents?

If a single agent with enough tools seems able to do anything, why split it into several? The answer is not "the model is not smart enough," but four very practical structural limits:

| Limit | Difficulty for a single agent | Benefit of splitting |
| --- | --- | --- |
| **Context and attention** | All data, tools, and conversation are packed into one window; the longer it gets, the easier to forget or confuse things | Each role loads only the information it needs, keeping attention focused |
| **Role conflict** | Having to both brainstorm boldly and critique strictly makes two sets of standards pull against each other in one prompt | Creation and review are separated, so each standard is clear |
| **Permission isolation** | One agent holds both query and payment permissions, concentrating risk | The agent that reads data cannot place orders, making least privilege easy to enforce |
| **Parallelism and specialization** | Tasks run in a single queue while the agent must cover every domain | Independent subtasks can run in parallel, each with dedicated tools and prompts |

A familiar analogy is "an editorial team": a reporter gathers and verifies facts, an editor writes the prose, and a proofreader catches errors, each with distinct responsibilities and authorization. Wearing all three hats on one person is possible, but it is all too easy to go easy on yourself when you are both writing and reviewing.

Before adding members, however, always ask first: **is a single agent truly not enough?** Multiple agents bring extra back-and-forth communication, longer latency, higher token costs, and the risk of errors passing between roles (a downstream role may treat an upstream mistake as fact). If "one agent plus a clear process and guardrails" can solve it, there is no rush to form a team. The workflow designs in Chapter 8 are often the more stable choice in many situations.

:::tip[💡 Tip]
Use "three questions" to decide whether to split: (1) Are mutually independent permissions needed (such as read-only versus writable)? (2) Are mutually checking standards needed (such as writing versus review)? (3) Are the subtasks independent enough to run in parallel or to hold large amounts of specialized context? If all three answers are "no," stay with a single agent; if any is "yes," then consider forming a team.
:::

:::warning[⚠️ Common Mistake]
Spinning up five or six agents "to look advanced," when each only does a job that could be finished in one or two lines. The more roles there are, the more the number of handoffs and coordination costs grow multiplicatively, making the system slower, more expensive, and harder to debug than a single agent. Start with two roles (for example, "execution" and "review"), and expand only if they demonstrably add value.
:::

:::example[📝 Example 1: Should This Be Split into Multiple Agents?]
**Question**: Decide whether each of the three tasks below suits a "single agent" or "multiple agents," and give one reason for each: (1) translate an English email into Traditional Chinese; (2) produce an investment memo containing market data, charts, and regulatory checks; (3) fetch weather data every day and compile a one-line summary.

**Steps**:

1. (1) Single step, single output, no need for different permissions or checks → a single agent suffices.
2. (2) Requires verifying data (read-only external access), writing analysis, and reviewing regulations and figures (different standards and permissions) → suits division among multiple agents.
3. (3) Fixed steps, single data source, no open-ended judgment → a fixed workflow or single agent is enough; no team needed.

**Answer**: Only (2) meets the conditions for splitting — "permission isolation" and "mutual checks." For (1) and (3), a single agent or workflow is simpler and more reliable. Whether to split depends on the task's structure, not its "prestige."
:::

:::example[📝 Example 2: Reducing Risk Through Permission Isolation]
**Question**: A procurement flow originally had one agent both "searching supplier quotes" and "creating purchase orders." Explain how splitting it into a "research agent" and an "ordering agent" enforces least privilege, and point out what still requires attention.

**Steps**:

1. Give the research agent only tools for "read quotes" and "look up historical prices," with no write or ordering capability whatsoever.
2. Only the ordering agent holds the "create purchase order" tool, and its input must come from an approved quote summary, paired with a spending cap and human-in-the-loop approval (Sections 5-3 and 5-4).
3. Even if the research agent reads a quote page hiding malicious instructions, it has no authority to place an order directly, so the risk is contained within a permission boundary.

**Answer**: Splitting places "looking up data" and "moving money" in different trust domains — a classic application of separating research (read-only) from execution (controlled writes). Guardrails and approval gates are still needed, however, because the ordering agent itself can be misled by a forged summary or an improper handoff.
:::

:::quiz[🧠 Quiz 7-1]
**1. Which of the following is NOT a typical reason to split into multiple agents?**
- [x] To make every agent's replies longer
- [ ] To isolate permissions at different levels
- [ ] To keep creative and review standards independent of each other

> Explanation: Splitting addresses context, role conflict, permissions, and parallelism; it has nothing to do with reply length.

**2. Before deciding whether to form a team, what should be confirmed first?**
- [x] Whether a single agent with a clear process and guardrails is actually sufficient
- [ ] How many models are available to choose from on the team
- [ ] Whether the system prompt can be made more flamboyant

> Explanation: Multi-agent systems carry real coordination overhead, so first confirm that a single agent is inadequate before splitting.

**3. "The research agent is read-only; only the ordering agent may write" mainly enforces which principle?**
- [x] Least privilege and trust-domain isolation
- [ ] Give every agent the same master key
- [ ] Remove all human-in-the-loop approval

> Explanation: Concentrating high-risk write permissions in a controlled role limits the blast radius if that role fails or is influenced by an injection.
:::

## 7-2 Division of Labor: Research, Writing, and Review

The most common and best-tested division of labor is the **"research–writing–review" trio**, supported by an **orchestrator** responsible for scheduling and convergence:

| Role | Responsibility | Suitable tools | What it should not do |
| --- | --- | --- | --- |
| **Researcher** | Gather, verify, and organize raw facts and sources | Search, database queries, document reading | Do not draw conclusions or turn facts into claims on their own |
| **Writer** | Produce a coherent draft based on the research | Document editing, template application | Do not fabricate data the research did not provide |
| **Reviewer / Critic** | Compare the draft against the original evidence, find errors, and suggest fixes | Verifiers, rule checks, comparison tools | Do not take over rewriting directly (to avoid blurred accountability) |
| **Orchestrator** | Assign tasks, control order, and decide when to converge or redo | Need not touch domain tools directly | Do not write content personally, so as to preserve impartial arbitration |

There is a trap here that is easy to fall into: **letting the reviewer see the writer's "confident" draft lowers its willingness to find faults.** Models tend to go along with fluent, assured text, so a better design gives the reviewer both the "original evidence" and the "draft," requiring a point-by-point comparison rather than merely asking "is this draft good?" In stricter settings, research and review can even independently produce fact lists and then cross-check them.

Prompt design for role division also has a knack: rather than pasting a single label "You are a researcher," spell out **what the input is, what the output format should be, and where crossing boundaries is forbidden.** For example, fix the researcher's output into three columns — "facts / sources / uncertainties" — so the writer may cite only the "facts" column, making it naturally hard for unverified content to slip downstream. This applies the guardrail spirit of Chapter 5 to the interfaces between roles.

:::tip[💡 Tip]
Make the "handoff interface" more concrete than the "role name." Instead of writing "the researcher passes the results to the writer," specify that the researcher output a fixed JSON: `{fact, source, confidence}`. Allow the writer to cite only `fact`, and require it to flag any fact with low `confidence` as pending confirmation. Once the interface is clear, accountability and the origin of errors are easy to trace.
:::

:::warning[⚠️ Common Mistake]
Connecting the "researcher," "writer," and "reviewer" to the exact same prompt and changing only the opening title. Such roles have no real difference in standards; it is simply the same model copied three times, costing more money and time without any benefit of mutual checking. The key to division of labor is "different goals, different tools, different output formats" — not names.
:::

:::example[📝 Example 1: Designing Roles for a "Product Launch Press Release"]
**Question**: A company wants to automatically produce a press release for a product launch, ensuring accurate data, smooth prose, and no exaggeration of unannounced features. Design the inputs, outputs, and boundaries for the researcher, writer, and reviewer roles.

**Steps**:

1. Researcher: Input is internal product specification sheets and public financial reports; output three columns — "publicly disclosable facts / sources / non-disclosable items," with no speculation about unannounced features.
2. Writer: Cite only facts the researcher marked "publicly disclosable," apply the press release template to produce a draft, and add no new figures or timelines.
3. Reviewer: Compare the draft against the researcher's "publicly disclosable facts" list point by point, flag any unsourced numbers, absolute claims (such as "industry first"), and misstated specifications, and return a list of corrections rather than rewriting the draft directly.
4. Orchestrator: If the correction list is empty, converge and deliver; otherwise return the draft to the writer for revision, up to two rounds, and escalate to a human if it still fails.

**Answer**: By separating "disclosable / non-disclosable" columns and requiring every draft claim to map to a source, regulatory and reputational risks are built into the role interface. The reviewer only checks evidence without helping write, preserving clear accountability and auditability.
:::

:::example[📝 Example 2: Why Not Let One Agent Write and Review Its Own Work?]
**Question**: Someone argues, "To save cost, just let the writer self-critique." Compare self-review with independent review in terms of "data consistency," and explain when self-review is still acceptable.

**Steps**:

1. Self-review bias: When a model re-reads its own fluent prose, it tends to reuse the same assumptions and "look right past" an erroneous number it inserted itself (continuing the self-favoritism from Section 6-3).
2. Independent review: The reviewer compares point by point against original evidence, does not share the writer's reasoning path, and is better able to catch numbers that appeared out of nowhere.
3. Conditions for acceptable self-review: Low risk, reversible, and backed by an objective verifier (for example, a program checking that "every number in the draft equals the source table") — self-assessment plus rule checks is then sufficient.

**Answer**: The key is not "more people," but "whether the same set of assumptions is shared." In high-risk settings, keep the reviewer independent of the writer and guard with original evidence; in low-risk settings, self-assessment plus a deterministic verifier avoids unnecessary cost.
:::

:::quiz[🧠 Quiz 7-2]
**1. In a multi-agent division of labor, what is the thing a reviewer least should do?**
- [x] Approve a draft based solely on its fluency, without looking at the original evidence
- [ ] Compare the draft with the original evidence point by point
- [ ] Flag unsourced numbers and return a list of corrections

> Explanation: The reviewer's value lies in checking the writer against independent evidence; fluency is not correctness, and judging by subjective impression defeats the purpose of dividing roles.

**2. What is the main benefit of having the researcher output a fixed "facts / sources / uncertainties" format?**
- [x] Downstream roles can cite only sourced facts and errors are easy to trace back to their origin
- [ ] The researcher no longer needs to actually look anything up
- [ ] It makes output shorter

> Explanation: A structured handoff interface turns "traceable to a source" into an executable rule while facilitating audit and debugging.

**3. Regarding the orchestrator's role, which statement is correct?**
- [x] Handles assignment, ordering, and convergence decisions, without writing content personally so as to preserve impartial arbitration
- [ ] Must hold all write permissions so it can edit the draft at any time
- [ ] Can simply share the same prompt as the writer

> Explanation: The orchestrator focuses on process and arbitration; if it joins production itself, it loses the standing to judge objectively when work should be rejected and redone.
:::

## 7-3 Communication and Handoffs: Messages, Shared State, and Protocols

Once roles are defined, the next problem is "how to pass information to the next participant." Multi-agent communication has three main patterns, each with trade-offs:

| Pattern | How it works | Strengths | Weaknesses | Best for |
| --- | --- | --- | --- | --- |
| **Message passing** | Agents directly exchange structured messages or conversations | Flexible; easy to follow the conversational thread | Distortion through repeated retelling; message volume balloons | Back-and-forth negotiation, multi-turn dialogue |
| **Shared state / blackboard** | All roles read and write the same shared document or state area | Single source of truth; avoids repeated retelling | Must manage concurrent writes and versions | Multiple participants accumulating one deliverable together |
| **Handoff** | Transfers control along with the necessary context in one move | Clear responsibility; explicit switch point | Requires packing the full context before transfer | Pipeline-style stage transitions |

In practice these are often combined: use **shared state** to store "authoritative data" (such as the fact table approved by research), **message passing** for negotiation and rejection reasons, and **handoffs** to transfer control between stages. The guiding principle is "**store data once, pass only what messages need**": rather than copying an entire long report among three agents, put it in a shared location and include only "location + summary + fields to process this time" in the message.

On standardization, the 2025–2026 ecosystem has produced two protocols with a clear division of layers: **MCP (Model Context Protocol, Chapter 3)** governs "how an agent connects to tools and data sources," while protocols such as **A2A (Agent-to-Agent)** focus on "how different agents discover one another, pass tasks, and exchange results." At the framework level (such as AutoGen, CrewAI, OpenAI Agents SDK, and LangGraph), ready-made handoff and state management is also commonly provided, saving you from reinventing the wheel.

Finally, do not overlook the **handoff contract**: every transfer should state four things clearly — what format the input is in, what the expected output looks like, how completion is marked in the state, and whom to fall back to on failure. An unclear contract is precisely the breeding ground for downstream "guesswork" and duplicated work.

:::tip[💡 Tip]
Define "minimal sufficient context" for each handoff: pack only the fields, source references, and constraints that the downstream role needs to finish its work, rather than swallowing the entire conversation verbatim. The leaner the context, the less likely downstream is to be led astray by irrelevant old messages, and the more tokens you save.
:::

:::warning[⚠️ Common Mistake]
Having agents "retell freely" in plain natural language when handing off results, with no fixed fields and no shared source. With each retelling comes another round of paraphrasing and condensation; after three hops the classic "telephone game" errors appear — "a figure got rounded into a different number," "a qualifying condition was dropped." Important handoffs should always use a structured format and point to the same authoritative data.
:::

:::example[📝 Example 1: Designing a Handoff Contract]
**Question**: For the "research → writing" handoff, write out a handoff contract covering input format, expected output, completion marker, and failure fallback rules.

**Steps**:

1. Input format: Research outputs a JSON array, each entry containing three fields — `fact`, `source_url`, and `confidence` (high / medium / low) — plus an `unresolved` list.
2. Expected output: The writer produces a draft in which every paragraph must carry an annotation mapping to the index of at least one `fact`; any citation of a `confidence = low` fact must be marked "pending confirmation."
3. Completion marker: Once the draft passes the initial check that "all figures have a corresponding index," set the state to `draft_ready` and pass it, along with the unresolved list, to the reviewer.
4. Failure fallback: If the draft contains a number with no corresponding index, or key facts are insufficient, return it to research noting which entries are missing, without filling in the gaps itself.

**Answer**: This contract turns "whether we can proceed" into a checkable condition rather than leaving it to downstream judgment. Data has a single source and responsibility has a clear owner, so if something goes wrong, it is quick to locate whether research missed a lookup or the writer fabricated content.
:::

:::example[📝 Example 2: Message Passing or Shared State?]
**Question**: Three agents jointly maintain a "competitor analysis table": one fills in prices, one features, and one reviews, before compiling everything into a report. Compare "passing messages to one another" with "sharing a single table," and choose the better fit.

**Steps**:

1. Message passing: The price agent passes its results to the feature agent, then to the review agent, then to the compiler; everyone must carry the accumulated work of those before them, so messages grow ever longer and may end up working from different versions.
2. Shared state: All three read and write the same shared table keyed by "competitor name," each updating only its own columns; the compiler reads the final table directly.
3. Comparison: A shared table provides a single source of truth, avoids repeated retelling and version divergence, and needs only column locks or write permissions to prevent agents from overwriting one another.

**Answer**: This scenario suits the shared-state (blackboard) pattern, because the task is "jointly accumulating a structured deliverable" rather than back-and-forth negotiation. Use message passing for flows requiring repeated debate or rejection; the two can also be combined, with a shared table for facts and messages for negotiation.
:::

:::quiz[🧠 Quiz 7-3]
**1. Which task best suits the "shared state (blackboard)" pattern?**
- [x] Multiple roles jointly accumulating and updating the same structured deliverable
- [ ] Negotiation requiring many rounds of debate and repeated rejections
- [ ] A single-step translation

> Explanation: Shared state provides a single source of truth for collaboratively filling in one dataset; back-and-forth negotiation suits message passing better.

**2. Which of the following should NOT be included in a handoff contract?**
- [x] Each agent's preferred font and color scheme
- [ ] Input and output formats
- [ ] Whom to fall back to on failure

> Explanation: A handoff contract defines data formats, completion markers, and exception paths; appearance preferences have no bearing on collaboration correctness.

**3. Regarding the division between MCP and A2A, which statement is correct?**
- [x] MCP focuses on connecting agents to tools / data sources, while A2A focuses on interoperability among agents
- [ ] Both are protocols for compressing image files
- [ ] MCP only handles translation, and A2A only handles payments

> Explanation: MCP standardizes the "toward tools" interface, while A2A-type protocols standardize "toward other agents" task exchange; they belong to different layers.
:::

## 7-4 Conflicts, Duplication, and Coordination Cost

Multiple agents do not automatically become stronger; they introduce new failure types that a single agent never encounters. The four most common are:

| Problem | Typical symptom | Prevention and fix |
| --- | --- | --- |
| **Conflicting opinions** | Research says the data is X, review says it is Y, neither yields | Designate a single arbitrator (the orchestrator) and an authoritative source, and specify whose word prevails |
| **Duplicated work** | Two roles each look up the same data and calculate the same total | Shared state plus result caching; mark each role's scope when assigning tasks |
| **Context distortion** | After repeated retelling, qualifying conditions are dropped and numbers are rewritten | Structured handoffs; cite authoritative locations rather than retelling full text |
| **Cascading errors** | Upstream misreads one number and the entire downstream chain follows it wrong | Add an objective verifier at the source and independently recheck key facts |

Beyond these is the most easily underestimated **coordination overhead**: every handoff is a model call, and every round of back-and-forth adds latency and token cost; the more roles there are, the more complex the prompts, interfaces, and logs to maintain. A common real-world observation is that "a two-agent system is twice as slow and three times as expensive as a single agent, with only a small gain in quality." Therefore, when evaluating a multi-agent design, do not count only answer quality — also calculate **total cost and total elapsed time per unit of work**.

A pragmatic convergence design is to set a "round budget" and "arbitration points": cap how many rejection-and-redo rounds the orchestrator may schedule, and beyond that, stop the automated back-and-forth and compile the disputes and evidence so far into a summary for a human to decide. This both prevents agents from endlessly rejecting one another (echoing the infinite loops of Section 6-4) and leaves the hardest value judgments to people.

:::tip[💡 Tip]
Annotate every shared fact with "source + version + timestamp," and designate a single arbitrator. When two roles disagree, do not settle it by "who sounds more persuasive," but by returning to "whose evidence is newer and more authoritative" — conflicts then converge quickly and leave an auditable basis for the judgment.
:::

:::warning[⚠️ Common Mistake]
Letting all agents debate freely as equals, with no arbitrator and no round cap. The usual result is two sides repeatedly rejecting each other, each doing extra lookups, with email-like messages piling up — burning money while stalling delivery. Multi-agent systems need a clear "locus of decision authority" and "when to stop debating," not an unrestricted democratic discussion.
:::

:::example[📝 Example 1: Resolving an Upstream–Downstream Conflict]
**Question**: The research agent reports "last quarter's revenue was 120 million," while the review agent, after checking the financial report, insists it was "110 million." The two are deadlocked. How should the orchestrator handle it? Write out the convergence steps.

**Steps**:

1. Return to the authoritative source: Ask both sides to annotate the source and retrieval time of their figures (an internal spreadsheet draft, or a published financial report).
2. Decide precedence: Apply the pre-set rule "published financial report > internal draft," confirm 110 million as authoritative, and record the reason for the discrepancy (the draft included unrecognized orders).
3. Notify corrections: Ask the research agent to update the fact table with a version tag, and have the writer regenerate the affected passages from the new value.
4. Leave an audit trail: Log "120 million → 110 million, basis, and time of correction," and check whether any other passages still cite the old value.

**Answer**: Replacing mutual persuasion with "a pre-set source precedence + an arbitrator's ruling + version records" lets the conflict converge quickly under a single rule, while also preventing the erroneous figure from lingering elsewhere in the report.
:::

:::example[📝 Example 2: Calculating Coordination Cost]
**Question**: A task performed by a single agent averages 4 model calls and 20 seconds. After switching to a four-role team of "research + writing + review + orchestration," each round of handoffs and rejections averages 18 calls and 95 seconds, while the quality score rises from 78 to 84. Analyze from a cost-benefit perspective whether this is worth deploying, and propose improvements.

**Steps**:

1. Increase: Roughly 4.5× the calls and 4.75× the latency, for a 6-point quality gain.
2. Judgment: If this is a high-risk task where the cost of error far exceeds compute cost (such as regulatory documents or financial reports), a 6-point gain may be worthwhile; for a low-risk daily digest, it is clearly not worth it.
3. Improvement 1: Move the objective checks in research and review to cheap rule-based programs, reducing model calls.
4. Improvement 2: Set a cap of "deliver on first pass, at most one rejection round" to avoid repeated back-and-forth; use a small model for routine handoffs.

**Answer**: The value of multiple agents should be measured as "quality gain ÷ added cost and latency," weighted by task risk. Through deterministic verification, rejection caps, and model routing, you can often get similar quality at a fraction of the cost of the full four-role team.
:::

:::quiz[🧠 Quiz 7-4]
**1. What does "cascading error" refer to in a multi-agent setting?**
- [x] An upstream agent's mistake is treated as fact downstream and spreads as it propagates
- [ ] All agents simultaneously become more polite
- [ ] The system automatically deletes old logs

> Explanation: Without source verification at handoffs, a single error can contaminate every subsequent deliverable along the pipeline, so objective checks must be added at the source.

**2. What is most effective for resolving disagreements between roles?**
- [x] Pre-designate an authoritative source and a single arbitrator, and decide by rule
- [ ] Let them debate indefinitely until one side gives in
- [ ] Pick an answer at random

> Explanation: Clear source precedence and arbitration let conflicts converge quickly and traceably, avoiding deadlock and runaway cost.

**3. Besides answer quality, what else must be factored into the decision to use multiple agents?**
- [x] Extra model calls, latency, and maintenance complexity introduced by handoffs
- [ ] The number of desks and chairs in the office
- [ ] The font size of the prompt

> Explanation: Coordination overhead is the most commonly underestimated cost of multi-agent systems and must be weighed against quality gains to confirm a positive net benefit.
:::

:::try[🧪 Try It]
Pick a task that involves "verify first, then write, then catch errors" (for example, outlining a presentation on a topic of your choice). First run it once with a single agent, noting how many rounds it took and whether it caught its own errors. Then split it into three roles — research, writing, and review — and define a fixed output format for the researcher (such as "facts / sources / uncertainties"), then run it again. Compare accuracy, number of round trips, and the effort you had to invest, to see whether division of labor truly produced a net gain.
:::

:::challenge[🔥 Challenge]
Design a multi-agent system that "automatically generates a weekly industry analysis and emails it to a supervisor": a researcher gathers data, a writer drafts, a reviewer checks figures and sources, and an orchestrator controls the flow. Draw out the handoff contracts between roles, specifying which data goes into shared state and which uses message passing; then write a convergence and prevention mechanism for each of two scenarios — "research and review disagree on the same number" and "two roles looked up the same report twice" — and estimate what rejection and round caps you would set.
:::

:::key[🔑 Key Terms]
**Multi-agent collaboration**: multiple specialized agents dividing labor and communicating to complete a task that is hard for one agent alone. **Orchestrator**: a role handling assignment, ordering, and arbitration for convergence without producing content itself. **Research / Writing / Review**: the classic three roles that verify facts, produce a draft, and check evidence for errors. **Permission isolation**: giving each role only the minimum permissions it needs. **Message passing**: a pattern in which agents communicate back and forth via structured messages. **Shared state / blackboard**: a pattern in which multiple parties read and write the same authoritative dataset to accumulate a deliverable. **Handoff**: a mechanism that transfers control along with the necessary context in one move. **Handoff contract**: an agreement specifying input format, expected output, completion marker, and failure fallback rules. **A2A (Agent-to-Agent)**: a protocol focused on discovery and task exchange among agents. **Cascading error**: a phenomenon in which upstream errors propagate and amplify along the handoff chain. **Coordination overhead**: the extra calls, latency, and maintenance cost from multiple handoffs. **Single source of truth**: a design in which authoritative data is stored once and referenced by all roles.
:::

:::exam[🏆 Exam: Chapter 7]
**1. Which is the most well-founded reason to split into multiple agents?**
- [x] Needing to isolate different permissions, or to keep mutually checking standards independent
- [ ] Wanting every reply to be longer
- [ ] A single agent cannot call tools at all

> Explanation: Permission isolation, mutual checks, context, and parallelism are the substantive reasons to split — not spectacle or word count.

**2. In the "research–writing–review" division, what is the reviewer's ideal input?**
- [x] Both the original evidence and the draft, so it can compare point by point
- [ ] Only the draft, told "it is written very well"
- [ ] Only the conclusion, with no access to sources

> Explanation: Only by independently comparing against original evidence can the reviewer avoid echoing fluent text and catch content with no source.

**3. What does the researcher's fixed "facts / sources / uncertainties" output mainly strengthen?**
- [x] A handoff interface in which downstream can trace sources and cite only evidenced facts
- [ ] Freeing the researcher from having to verify anything
- [ ] Automatically increasing model parameters

> Explanation: A structured interface turns "traceable to a source" into an executable rule and makes it easy to pinpoint which stage caused an error.

**4. Which communication pattern best fits multiple roles jointly accumulating the same structured table?**
- [x] Shared state (blackboard)
- [ ] Each participant continuously retelling the full text to the next
- [ ] No communication at all, with everyone guessing

> Explanation: Shared state provides a single source of truth, avoiding repeated retelling and version divergence when collaboratively filling in one deliverable.

**5. What should a clear handoff contract contain?**
- [x] Input format, expected output, completion marker, and failure fallback rules
- [ ] The inspiration behind the roles' names
- [ ] The color of the server casing

> Explanation: A handoff contract turns "when we can proceed and whom to fall back to on error" into explicit rules, reducing guesswork and rework.

**6. Regarding the relationship between MCP and A2A, which statement is correct?**
- [x] MCP governs agents connecting to tools and data sources, while A2A-type protocols govern interoperability among agents
- [ ] They are two old names for the same protocol
- [ ] Both are used only for image compression

> Explanation: The two standardization layers target different objects — one faces tools, the other faces other agents — and complement each other.

**7. What is a "cascading error"?**
- [x] An upstream mistake is treated as fact downstream and spreads along the chain
- [ ] The system automatically fixes all errors
- [ ] The model becomes more polite in long conversations

> Explanation: Without source verification at handoffs, a single error can contaminate the entire pipeline; source checks and independent re-verification are needed to catch it.

**8. What is the most appropriate way to resolve a disagreement over a number between two roles?**
- [x] Decide by a pre-set source precedence, ruled by a single arbitrator and documented
- [ ] Let them argue until one side gets tired
- [ ] Take the average of the two numbers

> Explanation: Converging via an explicit authoritative source and arbitration is both fast and auditable; averaging or deadlocking is not a valid basis.

**9. What does "coordination overhead" refer to?**
- [x] Extra model calls, latency, and maintenance complexity from multiple handoffs
- [ ] The cost of buying a new computer
- [ ] The page limit of the system prompt

> Explanation: Back-and-forth communication in multi-agent systems amplifies call counts and latency, and must be weighed against quality gains for net benefit.

**10. Which measure best prevents multiple agents from endlessly rejecting one another?**
- [x] Set rejection and round caps, and when exceeded, compile the disputes for a human to decide
- [ ] Remove all verifiers
- [ ] Let each role keep doing extra lookups with no endpoint

> Explanation: A round budget and arbitration points prevent automated back-and-forth from deadlocking (echoing Section 6-4) and leave value judgments to people.
:::
