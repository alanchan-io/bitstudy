---
title: 'Planning and Reasoning: Breaking Down Hard Problems'
order: 6
level: 3
minutes: 23
summary: 'Starting from chain-of-thought and structured reasoning, this chapter compares thinking-while-acting with plan-then-execute, adds reflection, self-critique, and feedback-driven retries, and finally identifies cost, latency, and infinite loops while teaching you to apply budget brakes.'
---

:::note[📌 Chapter Highlights]
Chapter 2 looked at the agent's basic "think while acting" loop, but real tasks are often more complex than demonstrations: one wrong step throws off everything that follows, and a problem that is too large cannot fit into a single answer. This is when you need to be more deliberate about the "thinking" part. This chapter introduces three techniques that make reasoning more reliable — chain-of-thought, which lays thinking out in the open; Plan-and-Execute, which sets a plan before taking action; and reflection and retries, which check the work after it is done. Finally, it honestly confronts the upfront costs of these techniques: money, time, and infinite loops that refuse to let go. By the end, you will see that planning is not about making it longer, but about being "sufficient to solve the problem and able to pull back."
:::

## 6-1 Chain-of-Thought and Structured Reasoning

When a model outputs an answer directly, you cannot see how it derived it; and if the answer is wrong, it is hard to tell which step went wrong. **The core idea of Chain-of-Thought (CoT) is simple: have the model write out its intermediate reasoning steps before giving a conclusion.** Making the steps explicit has two benefits: the model itself gets more "workspace" to work through the problem step by step, and a person (or a verification program) can inspect every link.

However, free-form thinking is natural language written paragraph by paragraph, which is hard for a program to parse reliably and tends to wander as it goes. In practice, teams therefore often switch to **structured reasoning**: defining fixed fields or tags in advance that force the model to think inside a frame. In 2025–2026, **reasoning models** also emerged that "internalize" thinking into the model (controllable through reasoning budgets or thinking effort), complementing explicit chain-of-thought.

| Reasoning approach | How it works | Strengths | Limitations | Best for |
| --- | --- | --- | --- | --- |
| Direct answer | Gives a conclusion straight from the input | Fastest and cheapest | Prone to errors on multi-step questions; not traceable | Simple Q&A, classification |
| Free-form chain-of-thought | Lets the model write out its own derivation | Improves multi-step problem solving | Inconsistent format, hard to verify, prone to verbosity | Math, open-ended analysis |
| Structured reasoning | Mandates fields such as "observation / inference / next step" | Parsable, checkable, easy to debug | Requires upfront effort to design the fields | Agent decisions, auditable processes |
| Reasoning model | Extends thinking internally with a controllable budget | No need to design prompts yourself | Higher cost and latency; thinking is not necessarily visible | Difficult planning and diagnosis |

For an agent, structured reasoning matters especially because its "next step" often has to translate directly into a tool call. Rather than letting the model write a free paragraph and then guessing its intent, it is better to require an output in a format like the following, which a program can read reliably:

- **Current state**: facts known so far, from tool returns or provided by the user.
- **Gaps**: what information is still missing before an action can be decided.
- **Inference**: the judgment drawn from the current state and the gaps.
- **Action**: which tool to call next, with what parameters, or "answer directly."
- **Basis**: why this action was chosen, and which goal or constraint it corresponds to.

:::tip[💡 Tip]
Do not aim for many fields; aim for fields that "can drive a decision." Three to five are usually enough; every extra field is another chance for the model to fill it in incorrectly or leave it blank. If you find yourself adding a field only to "look more rigorous," delete it.
:::

:::warning[⚠️ Common Mistake]
Assuming "the longer you write and the longer you think, the more correct the answer." A longer chain-of-thought increases token consumption and the surface area for error, and the model may even talk itself into drifting from the original task during a long stretch of reasoning. For simple steps such as looking up a stock price or converting a format, a direct answer is faster and more accurate; save deep reasoning for problems that genuinely need to be broken down.
:::

:::example[📝 Example 1: Turning Free-Form Thinking into Structured Reasoning]
**Question**: An agent needs to decide "whether this customer's order can be reissued." So far it has found: order status "shipped," logistics showing "delivered," and a customer email saying "not received." Write out its structured reasoning using the four fields "current state / gaps / inference / action."

**Steps**:

1. Current state: The order was shipped and the logistics record shows delivery; the customer claims non-receipt.
2. Gaps: Whether the person who signed for it was the customer themselves, whether the delivery address was correct, and whether there is evidence of misdelivery or third-party receipt.
3. Inference: The system record conflicts with the customer's claim; the available data alone cannot determine whether to reissue, and reissuing involves cost and inventory.
4. Action: Do not reissue directly; call the "retrieve proof of delivery" tool, mark the case as "pending human judgment," and draft an inquiry email without sending it.

**Answer**: The value of structure is that it exposes the "data conflict" explicitly as a gap, preventing the agent from jumping to a conclusion on its own. Where free-form reasoning might sail straight along "customer did not receive → reissue," fixed fields force it to face the contradiction first and choose verification over action.
:::

:::example[📝 Example 2: Why You Should Not Unfold a Long Chain-of-Thought at Every Step]
**Question**: An agent that "compiles weather and stock prices every hour and produces a morning digest" has a fixed flow of three steps: fetch data, format, and send. Someone argues that the model should write 500 words of reasoning at every step to ensure correctness. Give two arguments against this, and propose a more appropriate allocation.

**Steps**:

1. Cost and latency: Fetching data and formatting are deterministic operations that require no reasoning; 500 words of reasoning would add a large number of tokens and time to every run, adding up considerably over time.
2. Error surface: Long free-form reasoning can instead introduce a hallucination or drift, breaking a formatting step that was previously stable.
3. Better allocation: Hand fetching and formatting to programs and field validation; enable structured reasoning only for "anomaly judgments" (such as missing data or unreasonable values), with constrained output fields.

**Answer**: Reasoning is a resource to be spent where "judgment is needed." Handle fixed, verifiable steps with deterministic programs, and let the model step in only at genuinely ambiguous gates, balancing accuracy, speed, and cost.
:::

:::quiz[🧠 Quiz 6-1]
**1. What is the main purpose of Chain-of-Thought?**
- [x] Have the model lay out its intermediate reasoning steps, improving accuracy on multi-step problems and making them inspectable
- [ ] Make replies shorter
- [ ] Permanently increase the number of model parameters

> Explanation: Explicit reasoning provides extra workspace for step-by-step derivation and lets people or programs trace every step; it is not meant to shorten replies or change model parameters.

**2. Compared with free-form chain-of-thought, what is the biggest benefit of structured reasoning for an agent?**
- [x] Output has fixed fields that a program can parse and verify reliably
- [ ] It always produces more elegant prose
- [ ] It requires no tools at all

> Explanation: An agent's next step often translates directly into a tool call; fixed fields let a program read the "action" and "basis" reliably and make debugging easier.

**3. Regarding when to use deep reasoning, which is most appropriate?**
- [x] Reserve it for hard problems that need decomposition and judgment; handle simple deterministic steps with programs
- [ ] Unfold the longest reasoning at every step; longer is always safer
- [ ] Reason only when the user explicitly asks

> Explanation: Reasoning carries cost and error surface, so allocate it according to task difficulty; concentrating resources on genuinely ambiguous gates is the most efficient approach.
:::

## 6-2 Plan-and-Execute: Plan First, Then Act

Chapter 2 introduced ReAct: think one step, act one step, observe the result, then think about the next step. It is flexible, but it has a weakness — **a lack of global perspective**. Every step looks only at what is immediately in front of it, so you may only halfway through realize the direction is wrong, or turn a simple task into a long series of detours. **Plan-and-Execute changes the rhythm: lay out the complete plan in one pass, then execute it in order, and only go back to revise the plan (re-plan) when necessary.**

This division of labor brings three practical benefits. First, seeing the whole picture up front makes it easier to spot omissions or ordering mistakes; second, the plan itself is a reviewable artifact that can be shown to a person for approval before any action begins (connecting back to the approval gates in Section 5-4); third, the execution phase becomes simpler, since each step only needs to be checked against the plan rather than rethinking the overall direction every time.

| Dimension of comparison | ReAct (think while acting) | Plan-and-Execute (plan first, then act) |
| --- | --- | --- |
| Decision rhythm | Re-evaluates at every step | Sets a global plan first, then executes step by step |
| Global perspective | Weaker; prone to local optima | Stronger; sees the complete path up front |
| Responding to change | Naturally flexible; can pivot at any time | Requires explicitly designed "re-planning" triggers |
| Human review | Can only watch while it runs | The entire plan can be reviewed before execution |
| Best for | Changing environments, unpredictable paths | Predictable steps, high-cost tasks needing prior review |
| Main risk | Drift, detours | Plan falls behind reality, excessive rigidity |

The key is **not to treat the plan as an unchangeable decree**. Real environments change: tools return errors, data differs from expectations, and new constraints emerge midway. That is when you trigger re-planning rather than rigidly following the script. Common triggers include:

- A step fails or returns an anomaly that contradicts the plan's premises.
- New information not covered by the plan appears and is enough to change the subsequent order.
- Steps already executed take longer or cost more than expected, requiring a narrower scope.
- At a checkpoint, the agent finds it is still too far from the acceptance criteria.

:::tip[💡 Tip]
Make the plan "executable and checkable": write every step as "input → action → expected output." Then during execution, simply compare the "actual output" with the "expected output" to decide immediately whether to continue, retry, or re-plan — without relying on the model's subjective feeling.
:::

:::warning[⚠️ Common Mistake]
Letting "planning" balloon without bound: listing twenty steps in one go, hard-coding details that will not be needed until three hours later, and forbidding any change. The more detailed a plan is, the more likely reality is to disrupt it, and the costlier re-planning becomes. A better approach in practice is a "layered plan": first set three to five major phases, expand detailed steps only for the phase about to be executed, and keep the rest flexible.
:::

:::example[📝 Example 1: Writing an Executable Plan for a "Quarterly Operations Report"]
**Question**: Design a Plan-and-Execute plan for "produce last quarter's operations report and send it to management," requiring an expected output for every step and marking one condition that should trigger re-planning.

**Steps**:

1. Phase 1 · Collect: Pull last quarter's figures from the finance and business systems → expected output: two data tables with field checks passed.
2. Phase 2 · Reconcile: Compare total revenue from the two sources and flag discrepancies → expected output: a discrepancy list (empty if there are none).
3. Phase 3 · Produce: Fill the figures and key commentary into the company template → expected output: a draft report with markers for items to confirm.
4. Phase 4 · Review: Submit for management approval before sending → expected output: an approval record and the delivery result.
5. Re-planning trigger: If Phase 2 reveals a revenue discrepancy above 3%, pause Phase 3 and first ask Finance to confirm the accounting basis.

**Answer**: The plan places "reconciliation" before "production" and gives every step a verifiable output; if the data definitions do not agree, it re-plans instead of forcing out a report. Compared with thinking while acting, this better prevents erroneous figures from entering a formal report and makes the review gate clearly visible.
:::

:::example[📝 Example 2: ReAct or Plan-and-Execute?]
**Question**: Compare the two tasks below, choose the more suitable mode for each, and give one reason for each: (1) "Interpret the intent of an incoming customer email, which may require checking the order, logistics, or return policy, with the path depending on the content"; (2) "Every month, pull data from three fixed systems, reconcile it, produce a report, and send it to a supervisor for approval."

**Steps**:

1. (1) The path depends heavily on the email's content, and the next step is unknown until the message is read → ReAct is more suitable, letting the model decide as it reads whether to check the order or logistics.
2. (2) The step order is fixed, the data sources are clear, and a formal report requires prior review → Plan-and-Execute is more suitable, allowing the full plan to be presented for human approval before execution.

**Answer**: The choice hinges on "whether the path can be foreseen in advance" and "whether prior review is needed." Changing, diagnostic tasks suit thinking while acting; stable, high-cost processes suit planning before execution. The two are not a matter of good versus bad, but of matching the mode to the scenario.
:::

:::quiz[🧠 Quiz 6-2]
**1. What is the most significant advantage of Plan-and-Execute over ReAct?**
- [x] Forming a global plan first, making the full path visible and allowing human review before execution
- [ ] Completely eliminating the need for re-planning
- [ ] Always executing faster and more cheaply than ReAct

> Explanation: Having the whole picture reduces drift from local decisions, and the plan itself can be reviewed before work begins; however, it still needs a re-planning mechanism and is not necessarily cheaper.

**2. Which of the following best serves as a "re-planning" trigger?**
- [x] A tool return contradicts the plan's premises, such as reconciliation revealing a discrepancy above the threshold
- [ ] The model happens to change its font size
- [ ] The user praised the previous step's reply

> Explanation: When reality conflicts with the plan's assumptions, the agent should pause and redraw the remaining steps rather than charging ahead with the original plan.

**3. Regarding the "layered plan" approach, which statement is correct?**
- [x] Set a few major phases first, expand only the details about to be executed, and keep the rest flexible
- [ ] Hard-code every detail at once and forbid changes
- [ ] Make no plan at all and rely entirely on improvisation

> Explanation: Layering balances global perspective with adaptability, avoiding the double cost of excessive rigidity and frequent re-planning.
:::

## 6-3 Reflection, Self-Critique, and Retries

Even with a solid plan, execution can still go wrong: a tool parameter is filled in incorrectly, stale data is fetched, or a summary misses a key clause. **Reflection means asking one extra question before delivery: "Was that last step really right?"** Three common approaches are letting the same model critique itself (self-critique), checking with a deterministic verifier (format, numbers, rules), or bringing in a second model as an independent reviewer.

There is a reliability gap here that must be kept clear: **self-critique is cheap, but prone to "giving itself a high score."** Models tend to rationalize their own output and may even justify an error. By contrast, **external, objective signals are far more reliable** — whether a unit test passes, whether JSON is valid, whether a total equals the sum of its line items, whether a database write actually succeeded. Practical advice in 2025–2026 is consistent: when an objective check is available, do not rely on self-assessment alone; self-critique works best as a "first sieve," not the final gate.

| Reflection mechanism | How it works | Strengths | Reliability | Best for checking |
| --- | --- | --- | --- | --- |
| Self-critique | Ask the model to look back and find faults in its own work | Needs no extra tools; can catch semantic issues | Lower; prone to self-favoritism | Tone, completeness, logical consistency |
| Rule verifier | Program checks format, sums, and allowlists | Fast, cheap, deterministic | High | Fields, amounts, formats, permissions |
| Testing and execution | Run code, inspect write results | Directly verifies that it "actually works" | High | Code, files, database operations |
| Independent model review | A second model scores against a rubric | Less self-favoritism; can assess semantics | Medium | Factual accuracy, relevance, safety |

For reflection to be genuinely useful, the key is **retrying with feedback rather than rerunning unchanged**. If the first API call failed because of a wrong date format, the retry must put the error message into the context and explicitly request the correct format; simply sending the same request again will only produce the same error. At the same time, put a cap on retries (for example, at most three), and vary the strategy between attempts, or you will fall into the infinite loop discussed in the next section.

:::tip[💡 Tip]
Build "cheap and deterministic" verifiers first, then consider letting the model assess itself. For a report task, start by checking "sum of rows equals the total," "all required fields are non-empty," and "all numbers are positive." A few lines of code can block most elementary mistakes, faster and more accurately than asking the model to "review itself."
:::

:::warning[⚠️ Common Mistake]
Treating "self-critique" as the final quality guarantee, writing a single line "Please check and correct your answer" and assuming it is foolproof. The model may reply "No issues found after checking" while still carrying the original error, or it may become overly self-doubting and change a correct answer into a wrong one. Self-assessment must be paired with objective verification, and every retry should carry the specific reason for failure.
:::

:::example[📝 Example 1: Designing Reflection and Retries for Code Generation]
**Question**: An agent writes and executes Python code to analyze a spreadsheet. The first run returns `KeyError: 'amount'`. Write out its reflection and retry steps, and explain how to avoid spinning in place.

**Steps**:

1. Observe the feedback: Execution failed with an error reporting that the `'amount'` column was not found.
2. Check the current state: Call the "read column list" tool and discover the actual column name is `'金額'`.
3. Form a fix: Replace `'amount'` with `'金額'` in the code and add a column-existence check.
4. Retry with feedback: Re-run the corrected code and verify the output row count and total amount.
5. Set a cap: Retry at most three times; if the third attempt still fails, stop and report the error and the strategies already tried to a human rather than forcing more attempts.

**Answer**: The point is "verify first, then fix, retry with the cause, and set a cap." The error message becomes valuable feedback that lets the agent treat the root cause; the cap and variation in strategy keep it from repeatedly banging into the same wall.
:::

:::example[📝 Example 2: The Trade-off Between Self-Assessment and Objective Verification]
**Question**: A team uses "ask the model to self-check whether the contract summary omits anything" as its quality gate, yet repeatedly misses cap clauses. Analyze the cause and propose a more reliable alternative design.

**Steps**:

1. Cause analysis: Self-assessment lacks an explicit checklist, so the model tends to re-read along its own original summarizing path and gets the illusion that "everything seems covered" — precisely self-favoritism.
2. Add an objective basis: First have a program or rules extract all clauses concerning "amounts, caps, deadlines, and indemnities" from the contract, forming a checklist that must be covered one by one.
3. Cross-verify: Require the summary to label each checklist item as "covered / not covered," then have a second model or rule check whether the labels match the source text.
4. Keep self-assessment: Let the model assess tone and readability, but do not let it alone decide whether any facts are missing.

**Answer**: Turn "did we miss anything" from a subjective feeling into "checking item by item against an extracted clause list," paired with an independent review. Self-assessment can still polish wording, but key factual completeness must be guarded by enumerable, verifiable objective signals.
:::

:::quiz[🧠 Quiz 6-3]
**1. Among reflection mechanisms, which has the highest reliability and is best for checking formats and numbers?**
- [x] A deterministic rule verifier (a program checking sums, fields, and formats)
- [ ] Letting the same model freely "review itself"
- [ ] Asking the model to read its answer aloud once more

> Explanation: Program verification is deterministic, cheap, and free of self-favoritism; self-assessment tends to rationalize its own output and is better as a first sieve than a final gate.

**2. Why must retries "carry feedback"?**
- [x] So the agent can adjust its approach based on the failure cause instead of rerunning unchanged and getting the same error
- [ ] To make replies longer
- [ ] To bypass permission checks

> Explanation: Only by incorporating the error message into the context and varying the strategy does a retry have corrective effect; resending the same request simply repeats the same failure.

**3. Regarding self-critique, which statement is most accurate?**
- [x] It is cheap but prone to self-favoritism, so it should be paired with objective verification rather than serving as the sole gate
- [ ] It is more reliable than any objective test
- [ ] Once enabled, there is no need to set a retry cap

> Explanation: Self-assessment suits semantic and readability issues, but key facts should be handled by tests, rules, or an independent reviewer, and retries still need a cap.
:::

## 6-4 The Traps of Cost, Latency, and Infinite Loops

None of the techniques in the previous three sections is free: **every act of planning, reflection, or retry is one or more model calls**, and the context keeps growing, so token consumption often scales non-linearly rather than linearly with each round. Each additional round of reasoning also adds waiting time; for scenarios requiring real-time response, latency is itself a cost. Therefore, when designing an agent, you must treat "how much to think" as a budget to actively manage, not something to leave running unchecked.

More dangerous than spending money is an **infinite loop**: the agent gets stuck at one step, repeatedly calling the same tool, repeatedly patching the same piece of code, or bouncing the plan back and forth with re-planning, while making no real progress. There are three common causes:

- **Error unchanged**: The retry brings in no new information, so it hits the same pitfall every time.
- **Goal unsatisfiable**: The acceptance criteria exceed what the tools or data can deliver, so the agent can never reach them and keeps doing extra work.
- **Back-and-forth oscillation**: One step goes east, the next goes west; two actions cancel each other out and the state never actually advances.

| Control mechanism | What it blocks | How to implement |
| --- | --- | --- |
| Step / round cap | Endless back-and-forth | At most N steps or N rounds of tool calls per task |
| Token and time budget | Runaway cost and latency | Set a token limit and a timeout; converge or abort when exceeded |
| Progress monotonicity check | Oscillation and spinning in place | Record a state fingerprint; stop if there is no substantive change for K consecutive steps |
| Caching and reuse | Repeated calls to the same tool | Return cached results directly for read-only queries with identical parameters |
| Model routing | Using an expensive model for simple steps | Use a small model for classification and formatting, a strong model for planning and reasoning |
| Circuit breaking and degradation | Cascading failures | Stop after consecutive failures, then report to a human or fall back to a simplified flow |

The final principle matters greatly: **"being able to stop" is also a capability.** An agent that knows to stop cleanly when its budget is exhausted or progress has stalled, and honestly reports "where I am stuck, what I have done, and what is still missing," is far more reliable than one that powers on until it times out, burns a large sum of money, and delivers a half-finished result. Such termination messages should also be logged, becoming material for evaluation in Chapter 9 and observation in Chapter 8.

:::tip[💡 Tip]
Before going live, measure "how much a normal run costs": run ten representative cases, record the average step count, token count, and elapsed time, then set the cap at three to five times the average. A cap that is too tight will wrongly kill normal cases, while one that is too loose will not stop a runaway; you can only tune it accurately with a measured baseline.
:::

:::warning[⚠️ Common Mistake]
Setting only a "maximum step count" without a "progress check." If the agent repeatedly does the same useless thing across twenty steps, the step cap only hits the brakes at step twenty, by which point the money and time for the first nineteen steps have already been wasted. Adding an "early abort if the state has not changed for several consecutive rounds" saves considerable waste and hands the anomaly to a human sooner.
:::

:::example[📝 Example 1: Diagnosing and Fixing an Infinite Loop]
**Question**: An agent's task is "find the customer's latest contract and summarize it." It keeps calling the "search contracts" tool with the same customer ID, always getting "no records found," and is only forcibly stopped by the step cap after thirty rounds. Identify the cause and propose three improvements.

**Steps**:

1. Cause: The "no records found" return was not treated as feedback requiring a change of strategy, so the agent repeated the identical query; it also lacked a "stop if no progress" check.
2. Improvement 1 (retry with feedback): After the first "no records found," search by "customer alias / former ID" or ask the user to confirm the ID, rather than re-querying unchanged.
3. Improvement 2 (progress check): Log the parameters and results of every query; if two consecutive queries with identical parameters return identical results, stop immediately and report "no contract found for this customer."
4. Improvement 3 (premises and cap): Write "what to do when nothing is found" into the acceptance and stop-loss conditions, and set a lower maximum number of rounds (for example, 5).

**Answer**: An infinite loop is not solved merely by raising the cap; you must add three mechanisms together — "change strategy on failure," "abort when there is no progress," and "a clear exit when nothing is found" — so the agent can converge early or plainly report that it cannot do the task.
:::

:::example[📝 Example 2: Allocating a Reasoning Budget for a Task]
**Question**: An agent that "sorts fifty customer service emails daily into urgent / normal / spam" has been proposed to run every email through the strongest reasoning model with a full chain-of-thought. Estimate the problem with this and give a more economical layered design.

**Steps**:

1. Problem: Fifty emails × long reasoning each multiplies tokens and latency many times over; yet "classification" usually only needs intent reading and hardly calls for deep planning.
2. Layer 1: First use a cheap small model or rules to filter obvious spam (keywords, sender blocklist), leaving only cases needing a decision.
3. Layer 2: Use a small model with fixed output fields for routine classification, sampling only occasionally for review by a strong model.
4. Layer 3: Enable full reasoning and human attention only for emails flagged "urgent" or "semantically ambiguous."

**Answer**: Use "model routing plus simple-before-complex" to spend compute on the few genuinely hard cases. Most emails take a cheap, fast path, sharply lowering overall cost and latency while actually improving accuracy because key cases receive more attention.
:::

:::quiz[🧠 Quiz 6-4]
**1. What is one of the most common root causes of an infinite loop?**
- [x] Retries bring in no new feedback, repeatedly getting the same result with the same parameters
- [ ] The model's font setting is too large
- [ ] The user pressed the down arrow too many times

> Explanation: Without adjusting strategy based on failure and without a progress check, the agent keeps spinning on the same error; retries with feedback and aborting on no progress are the main fixes.

**2. Besides a "maximum step cap," why is a "progress monotonicity check" also needed?**
- [x] To detect spinning in place or back-and-forth oscillation early, without waiting until the step budget is exhausted
- [ ] To make replies more polite
- [ ] To increase the number of tools

> Explanation: Aborting early when the state shows no substantive change for several consecutive rounds saves wasted tokens and time and hands the case to a human sooner.

**3. What is the idea behind "model routing" for cost control?**
- [x] Use a small model for simple steps and a strong model for planning and deep reasoning
- [ ] Always use the strongest model for every step, for safety
- [ ] Use no model at all and write only fixed scripts

> Explanation: Allocating compute by task difficulty reserves the precious reasoning budget for genuinely ambiguous gates, balancing quality and efficiency.
:::

:::try[🧪 Try It]
Find a task that takes three to four steps (for example, "look up two sources of data, compare the differences, and produce a conclusion"). First ask the agent to run it once using the structured format "current state / gaps / inference / action," and observe whether it spells out assumptions and gaps clearly. Next, deliberately cause a tool failure (for example, give a wrong column name or stale data) and see whether it corrects itself using the error message or simply retries unchanged. Finally, add two rules — "at most 5 rounds" and "stop after two consecutive rounds with no progress" — and run it once more to compare the difference.
:::

:::challenge[🔥 Challenge]
Design an agent that "automatically diagnoses and repairs a data pipeline": it reads error logs, infers the cause, modifies configuration, and re-runs validation. Plan how it should first produce a repair plan with Plan-and-Execute, then confirm the fix with an objective verifier (not self-critique), and carry error feedback into each retry. Specifically address: when three consecutive repairs each make validation worse, which brakes and degradation mechanisms would you set so it does not keep making the system worse?
:::

:::key[🔑 Key Terms]
**Chain-of-Thought (CoT)**: having the model make its intermediate reasoning steps explicit before concluding, improving multi-step accuracy and traceability. **Structured reasoning**: constraining reasoning output with fixed fields (such as current state / gaps / inference / action) for reliable parsing and verification. **Reasoning model**: a model that internalizes the thinking process and allows control over its reasoning budget. **Plan-and-Execute**: a pattern that forms a global plan before executing in order, re-planning when necessary. **ReAct**: a pattern that reasons while acting, deciding the next step from feedback at each step. **Re-plan**: redrawing subsequent steps when reality conflicts with the plan's premises. **Reflection**: checking after the fact, before delivery, whether an action was correct. **Self-critique**: asking the model to find faults in its own work; cheap but prone to self-favoritism. **Deterministic verifier**: using program rules to check formats, sums, and permissions with reliable results. **Infinite loop**: a failure mode in which the agent gets stuck repeating actions with no substantive progress. **Progress monotonicity check**: a safeguard that aborts early when there is no change for several consecutive rounds. **Model routing**: assigning different models by difficulty to control cost and latency.
:::

:::exam[🏆 Exam: Chapter 6]
**1. What is the primary value of Chain-of-Thought?**
- [x] Laying out intermediate reasoning steps, improving multi-step accuracy and making the process inspectable
- [ ] Shortening replies
- [ ] Automatically switching to a cheaper model

> Explanation: Explicit derivation gives the model more workspace and lets people and programs trace every step; it has nothing to do with length or model switching.

**2. For an agent, why is structured reasoning more practical than free-form chain-of-thought?**
- [x] Fixed fields can be parsed reliably by a program and translated directly into tool calls and verification
- [ ] It forbids the use of any tools
- [ ] It guarantees a 100% correct answer

> Explanation: An agent's next step usually has to become a structured tool call; fixed fields let a program read and check it reliably, though they still do not guarantee absolute correctness.

**3. What is the standout advantage of Plan-and-Execute over ReAct?**
- [x] Having a global plan up front, so the complete path can be reviewed before execution
- [x] Completely eliminating the need for re-planning
- [ ] Execution is always faster

> Explanation: Global perspective and pre-execution review are its main advantages; it still requires re-planning to handle change and does not guarantee greater speed or lower cost.

**4. Which of the following best serves as a "re-planning" trigger?**
- [x] A tool return contradicts the plan's premises, such as reconciliation revealing a discrepancy above the threshold
- [ ] The plan text used a different font
- [ ] The numbering of completed steps consists of even numbers

> Explanation: When reality conflicts with assumptions, pause and redraw the plan; irrelevant surface changes should not trigger re-planning.

**5. In reflection mechanisms, which category includes checking "whether the sum of rows equals the total"?**
- [x] Deterministic rule verifier
- [ ] Self-critique
- [ ] Independent model review

> Explanation: Sum comparison is an objective rule written as a program; it is deterministic, free of self-favoritism, and more reliable than self-assessment.

**6. Why should you not rely solely on "asking the model to self-check for errors"?**
- [x] The model tends to rationalize its own output and exhibit self-favoritism, possibly missing errors or over-correcting correct ones
- [ ] Self-checking makes the model stop replying
- [ ] Self-checking cannot be written in Chinese

> Explanation: Self-assessment works as a first sieve, but key facts should be paired with objective verifiers or an independent reviewer rather than trusted alone.

**7. What is the core idea of retrying with feedback?**
- [x] Adjusting the approach based on the failure cause instead of resending the identical request
- [ ] Raising the retry count to unlimited on every attempt
- [ ] Ignoring error messages and continuing directly

> Explanation: Only by putting the error into the context and varying the strategy does a retry converge; rerunning unchanged simply repeats the same error.

**8. Which of the following best blocks an infinite loop of "spinning in place" early?**
- [x] Progress monotonicity check: abort when there is no substantive change for several consecutive rounds
- [ ] Raising the maximum step count from 20 to 100
- [ ] Changing the greeting on every retry

> Explanation: Merely raising the step cap only delays the brakes; detecting that the state is unchanged is what enables early stop-loss and handoff to a human.

**9. Regarding the relationship between reasoning and cost, which is most accurate?**
- [x] Planning, reflection, and retries all accumulate tokens and latency, and should be treated as a budget to manage
- [ ] Thinking a few more rounds adds no cost at all
- [ ] The more rounds of reasoning, the lower the latency necessarily becomes

> Explanation: Each model call carries a token and time cost, and the context grows with each round, so active management through budgets and routing is essential.

**10. Which practice comes closest to "model routing"?**
- [x] Use a small model for spam filtering and simple classification, and a strong model for complex planning
- [ ] Call the most expensive model for every task
- [ ] Disable all verification to save time

> Explanation: Allocating compute by difficulty concentrates resources on genuinely hard gates, balancing quality, cost, and latency.
:::
