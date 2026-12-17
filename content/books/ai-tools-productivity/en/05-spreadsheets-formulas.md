---
title: 'Spreadsheets, Formulas and Tidying Data'
order: 5
level: 1
minutes: 20
summary: 'Let AI help you handle spreadsheets: describe what you need in plain words and get a formula, read error messages, clean up messy data, pick the right chart for your numbers, and know which calculations you must always double-check yourself.'
---

:::note[📌 Chapter overview]
This chapter will not make you memorise formulas. It teaches you how to state what you need clearly so that AI writes the formula for you. We will work through four everyday situations in order: getting a formula from a plain description, asking AI to explain formulas and error messages, cleaning up messy data, and going from a pile of numbers to a chart and a conclusion. Remember one sentence at the end: **AI can think with you and write for you, but you must always double-check the important numbers yourself.**
:::

## 5-1 Describe It in Words, Get a Formula

Many people get a headache the moment they hear the word “function”, assuming they have to memorise dozens of English names before they can use a spreadsheet. These days you can work the other way round: just explain what you need the way you would to a colleague, and AI will write the formula for you to paste into a cell.

There is one condition: **you have to be specific enough.** “Add up my sales for me” is not enough — AI does not know where your data sits, what the condition is, or which cell the result should go in. Spell out the following and the formula will be far more accurate:

- **Where the data is**: which worksheet, which column range — for example, “column A is the branch, column D is the amount, and the data runs from row 2 to row 101”.
- **What the condition is**: for example, “only the Taipei branch”, “only March”, or “only amounts greater than 6000”.
- **Where the result goes**: for example, “in cell F2”.
- **What you want to see**: for example, “round the result to a whole number” or “show Not met when it is below 6000”.

Suppose you have a “Sales” sheet whose columns look like this:

| Column | Content | Example |
| --- | --- | --- |
| Column A | Branch name | Taipei, Taichung, Kaohsiung |
| Column B | Date | 2026-03-05 |
| Column C | Item | Laptop |
| Column D | Amount (NT$) | 32000 |

Once you have described this sheet to AI, you can say “please work out the total sales for the Taipei branch”, and it might reply with:

- Total: `=SUMIFS(D2:D101,A2:A101,"Taipei")`
- Count: `=COUNTIF(A2:A101,"Taipei")`
- Test whether the target was met: `=IF(D2>=6000,"Met","Not met")`
- Look up a unit price: `=XLOOKUP(A2,PriceList!A:A,PriceList!B:B,"Not found")`

Here are the four most common functions. **SUMIFS** adds up the values that meet a condition; **COUNTIF** counts the cells that meet a condition; **IF** makes a conditional decision; and **XLOOKUP** (or the older VLOOKUP) takes a value and looks up the matching record in another sheet.

:::tip[💡 Tip]
When you ask AI for a formula, also tell it which software and version you are using, for example “I use Excel 365 with the English interface” or “I use Google Sheets”. If AI gives you a newer function (such as XLOOKUP) and your version does not have it, ask again: “My version does not have this function. Please give me an alternative using INDEX and MATCH.”
:::

:::warning[⚠️ Common mistakes]
Function names and arguments can differ between languages and between programs: in some language versions Excel translates function names into the local language, and Excel, Google Sheets and LibreOffice Calc differ slightly in their functions too. Once you have a formula, first check what the function is called in your own software, rather than pasting the whole thing and not understanding the error message.
:::

:::example[📝 Example 1: Totalling sales by branch]
**Task**: The data is in A2:D101, with branches in column A and amounts in column D. Write the formula for “total sales of the Taipei branch” and explain what each part means.

**Steps**:

1. You want a total, so use a summing function: SUMIFS.
2. The first argument is the range to be summed: D2:D101.
3. The arguments that follow come in pairs for the condition: A2:A101 is the range the condition applies to, and "Taipei" is the condition itself.
4. Put it together and you get `=SUMIFS(D2:D101,A2:A101,"Taipei")`.

**Answer**: `=SUMIFS(D2:D101,A2:A101,"Taipei")`. It means “add up all the amounts from D2 to D101 whose row has Taipei in column A”.
:::

:::example[📝 Example 2: Assigning grade levels]
**Task**: Column P holds each student's total score, and column Q should show the grade: 90 or above is “Excellent”, 60 or above is “Pass”, and the rest is “Fail”. Describe the request to AI and explain how you would check the result.

**Steps**:

1. Tell AI: P2 is the total score, the result goes in Q2, and the tests must run from high to low.
2. AI might give you `=IF(P2>=90,"Excellent",IF(P2>=60,"Pass","Fail"))`.
3. Check the order: the formula tests 90 or above first, then 60 or above, and only then falls back to “Fail”.
4. Try it once with three pieces of data (for example 95, 75 and 40) and see whether the results match what you expect.

**Answer**: `=IF(P2>=90,"Excellent",IF(P2>=60,"Pass","Fail"))`. Once you have a formula, always try it on a few records whose answers you already know; do not apply it to the whole sheet in one go.
:::

:::quiz[🧠 Quiz 5-1]
**1. When asking AI to write a correct formula for you, which of the following matters most?**
- [x] Saying which range the data is in, what the condition is, and where the result should go
- [ ] Keeping the question as short as possible
- [ ] Choosing the most expensive spreadsheet software first

> Explanation: AI writes formulas based on the range and conditions you give it; the more specific the information, the less likely the formula is to point at the wrong column.

**2. You want to count how many times “Taichung” appears in column A. Which function should you use?**
- [x] COUNTIF
- [ ] SUMIFS
- [ ] IF

> Explanation: COUNTIF counts the cells that meet a condition; SUMIFS adds values up, and IF makes a conditional decision.

**3. Xiaohua asked “please work out the total for me”, and the formula AI gave produced the wrong number. What is the most likely reason?**
- [x] Xiaohua did not tell AI which range the data is in or what the condition is
- [ ] AI cannot add at all
- [ ] The spreadsheet software is broken

> Explanation: The problem is usually that the request was not clear enough. Add the worksheet name, the column range and the condition, then ask AI to correct it.
:::

## 5-2 Ask AI to Explain Formulas and Error Messages

When you meet a long, strange-looking formula, the easiest way to read it is not to memorise it but to paste it into AI and ask it to “explain it step by step in plain words”. This is especially good for learning: once you can see what it is doing, you can change it yourself next time.

There are only a handful of common error messages. Here they are in a table:

| Error message | Plain meaning | Common cause |
| --- | --- | --- |
| #N/A | Not found | The value you are looking for is not in the other sheet, or the spelling differs |
| #VALUE! | Wrong data type | Text sits where a number should be, or a date is actually text |
| #REF! | Invalid reference | The row or column being referenced has been deleted |
| #DIV/0! | Dividing by zero | The denominator is blank or 0 |
| #NAME? | This name is not recognised | A function name is misspelled, or a name that does not exist is used |

The usual way to deal with an error is: **first see what the error message means → find which cell's data is the problem → then decide whether to fix the data or wrap the error with IFERROR into a friendly message.** Do not reach for IFERROR the moment you see an error just to hide it: that only covers up the problem, and the data is still wrong.

:::tip[💡 Tip]
When you paste a formula to AI, paste “a few nearby rows and the column headings” along with it — it can then judge more easily whether the range is right. For example, tell it: “column A is the date, column D is the amount, the formula is …, please explain each step in plain words”.
:::

:::warning[⚠️ Common mistakes]
Formulas often end up wrapped in piles of brackets and commas, and leaving out one breaks the whole thing. Common mistakes include: brackets that do not pair up, ranges that do not line up (for example, summing D2:D101 but writing the condition only to A2:A100), and relative references where you needed absolute ones. When you ask AI to check a formula, state the whole formula and what it is meant to do so that it can really help.
:::

:::example[📝 Example 1: Explaining a SUMIFS in plain words]
**Task**: A colleague left you the formula `=SUMIFS(Sales!D2:D101,Sales!A2:A101,"Taipei",Sales!B2:B101,">=2026-03-01")`. Explain what it does.

**Steps**:

1. The outermost function is SUMIFS, which means “add up with conditions”.
2. The first argument, D2:D101, is the amount to be summed.
3. The second and third arguments form one condition: column A equals “Taipei”.
4. The fourth and fifth arguments form another condition: the date in column B is on or after 2026-03-01.
5. Multiple conditions are joined by AND: a row is added only if both are true.

**Answer**: The formula works out “the total of all amounts in the Sales sheet for the Taipei branch whose date is on or after 1 March 2026”.
:::

:::example[📝 Example 2: A lookup that returns #N/A]
**Task**: Xiaomei uses `=XLOOKUP(A2,PriceList!A:A,PriceList!B:B)` to look up unit prices. The first row shows #N/A, but she is sure the item “Laptop” is on the price list. How should she investigate?

**Steps**:

1. First ask AI: what does #N/A mean? It will tell you “not found”.
2. Check whether the text in A2 is written exactly the same way as on the price list; a common cause is an extra space, or a difference between full-width and half-width characters.
3. Ask AI how to handle it: for example, use TRIM to remove spaces, or add a fourth argument `"Not found"` at the end of the formula so that a friendly message appears when nothing is found.
4. If you just need a formula for right now, you can write `=XLOOKUP(A2,PriceList!A:A,PriceList!B:B,"Not found")`.

**Answer**: First confirm that the names on both sides match exactly (including spaces and full-width/half-width characters), then decide whether to add the “Not found” default. If you cannot pin down the cause right away, have the formula display “Not found” for now so the whole column is not full of errors.
:::

:::quiz[🧠 Quiz 5-2]
**1. A formula shows #DIV/0!. What is it most likely telling you?**
- [x] The divisor is blank or 0
- [ ] A function name is misspelled
- [ ] The data you are looking for cannot be found

> Explanation: #DIV/0! means the denominator of some division is 0 or blank; go back and check the denominator column in that cell.

**2. Which of the following is the most common cause of a “#NAME?” error?**
- [x] A function name is misspelled, or a function that does not exist is used
- [ ] The divisor is 0
- [ ] A cell was deleted

> Explanation: #NAME? means the software does not recognise the name you wrote — usually a spelling mistake in a function, or a reference to a name that has not been defined.

**3. Xiaoming's sheet has a whole row of #N/A, and he wraps the entire column in IFERROR to show blank. Is that the best idea?**
- [x] No — it may just hide a data problem; he should first find out why the value is not found
- [ ] Yes, because error messages look ugly
- [ ] Absolutely, because now the data is correct

> Explanation: IFERROR is fine to use, but only once you have confirmed the data is genuinely fine and the value is merely temporarily missing; wrapping it up immediately only makes errors harder to spot.
:::

## 5-3 Cleaning Up and Organising Data

The most time-consuming job in a spreadsheet is usually not doing arithmetic — it is “making dirty data clean”. AI can help you think through the cleaning steps, check formats and find suspicious duplicates, but there is one iron rule in tidying data: **always keep a copy of the original data first.**

| Common problem | What it looks like | Suggested way to handle it |
| --- | --- | --- |
| Extra spaces | “Taipei ” and “Taipei” are treated as different values | Use TRIM to strip leading and trailing spaces |
| Inconsistent dates | “2026/3/5”, “5 March” and “20260305” mixed together | Standardise on one date format |
| Full-width and half-width mixed | “（Taipei）” and “(Taipei)” | Convert everything to half-width, or standardise on full-width |
| Duplicate entries | The same customer appears twice, spelled slightly differently | Deduplicate by column, checking each entry by hand |
| Merged cells | Cells merged together, which breaks sorting and filtering | Unmerge, and fill the gaps with “repeat fill” |

You can tidy data in this order:

1. **Back up first**: copy the worksheet and add “original” to the name, for example “CustomerList_original”.
2. **Fix one kind of problem at a time**: spaces first, then dates, then duplicates — so that if something goes wrong you can trace back what changed.
3. **Leave a trail**: add columns recording the before and after, for example one column for “original date” and one for “cleaned date”.

You can also upload a CSV file to AI and ask it to help, but remember: **ask it for the steps and the rules — do not let it change your original file directly.** You could say: “This is my customer list. Please find duplicate rows, standardise the date format, and tell me the rule for each step; I will apply them myself.”

:::tip[💡 Tip]
Rows in a duplicate list that are “exactly the same” can be handled by a formula or tool, but rows that are merely “similar” (for example “Taipei Store” and “Taipei Branch”) need a person to judge. Ask AI to lay out the suspected duplicates side by side, then you decide which rows to merge — do not let it delete them automatically.
:::

:::warning[⚠️ Common mistakes]
Do not upload data with customers' names, phone numbers and addresses pasted in as they are. Keep only the columns you need and replace names with codes (for example C001) first, then ask AI to look at the format rules. Whether data may be uploaded at all also depends on your company's policy.
:::

:::example[📝 Example 1: Standardising date formats]
**Task**: Column B contains dates written in different ways, such as “2026/3/5” and “5 March”, and a few cells are stored as text. How would you ask AI to help tidy this up?

**Steps**:

1. First show AI a small table with the different ways of writing them, and ask: “Are these the same kind of date? What are the steps to convert them to the uniform 2026-03-05 format?”
2. It might suggest using “Data → Text to Columns” or text functions to split the dates apart, then reassemble them in a uniform format.
3. Pick one approach, add a “cleaned date” column, and apply the approach to all the data.
4. Finally check for any cells that failed to convert (for example still text, or showing an error), then delete the old date column you no longer need.

**Answer**: The key is to save the “cleaned date” in a separate column first, confirm the result is correct before replacing the original column, and know how each kind of date was converted.
:::

:::example[📝 Example 2: Deduplicating a list]
**Task**: You suspect there are duplicates in a 300-row customer list. How can you use AI to help without deleting data by mistake?

**Steps**:

1. Upload the data (mask personal details first) and ask AI for the column names and a possible basis for deduplication (for example a company registration number or a phone number).
2. Ask it to list the duplicate rows and mark which are “identical” and which are only “partly the same”.
3. Identical rows can be handled with the spreadsheet's “Remove Duplicates” feature; for partly identical rows, judge each one yourself.
4. After you are done, ask AI to check the row count and confirm the number removed matches what you expected.

**Answer**: First decide “which column is the basis for deduplication”, then let the tool handle the “identical” ones, and finally have a person review the “partly the same” ones.
:::

:::quiz[🧠 Quiz 5-3]
**1. Before tidying a dataset, what should the first step be?**
- [x] Back up the original data first
- [ ] Delete the rows that look suspicious first
- [ ] Merge all the cells first

> Explanation: Keep a copy of the original data so you can get back to it if the clean-up goes wrong; merged cells actually cause problems with sorting and filtering.

**2. The same customer appears in the list as “Taipei Store” and “Taipei Branch”. What should you do?**
- [x] Have AI list the suspected duplicate rows and let a person confirm before deciding
- [ ] Delete them all automatically
- [ ] Treat them as different customers

> Explanation: Names that are “similar” are not necessarily the same; they might really be two shops, so a person has to confirm.

**3. Which of the following is least suitable for uploading to AI as it is?**
- [x] A customer list containing names, phone numbers and addresses
- [ ] A public primary-school score statistics table
- [ ] A to-do list you made yourself

> Explanation: A customer list contains personal information and must be masked before uploading; besides, AI should not be allowed to edit the original file. Public statistics or your own list carry less risk.
:::

## 5-4 From Numbers to Charts and Conclusions

Once the data is tidy, the next step is “let the numbers speak”. Many people start by opening the chart tool, picking a chart that looks nice, and then trying to explain it. The better order is the opposite: **first decide what you want the reader to see, then choose the chart.**

| What you want to say | Suitable chart | Example |
| --- | --- | --- |
| Compare sizes or rank things | Column chart | Sales by branch, average score by class |
| Show change over time | Line chart | Monthly revenue, daily visitors |
| Show the share of each part | Pie chart (only a few categories) | Each product's share of total sales |

Pie charts are often misused: once there are many categories (more than four or five) they become hard to compare, and when the differences are small you cannot see them at all. If you only want to compare sizes, a column chart is usually clearer.

To ask AI for advice on chart type, give it the column names and what you want to say: “I have 6 branches and their monthly revenue. I want my manager to see which one fell the most. What chart fits, and why?” It will help you line up “the point you want to make” with “the type of chart”.

The last step is the conclusion: **write the conclusion as a single sentence.** For example, “In March this year, the Taichung branch's sales were 18% lower than the previous month — the biggest drop of the six branches.” That way the reader sees the point at a glance.

One more thing to remember specially: **AI is not guaranteed to do arithmetic.** It is good at producing text, not at being a calculator. If you ask it to “add up these columns for me”, it may get it right and it may get it wrong. So for important numbers, check them again yourself with the spreadsheet's SUM or a calculator at hand; better still, ask AI only for “which formula to use” and let the spreadsheet do the calculating.

:::tip[💡 Tip]
When you ask AI to “pull out the key points”, you can require that “every conclusion comes with the matching number and the calculation”. When you can see the calculation, it is easier to judge whether the conclusion makes sense, and easier to check the sums yourself.
:::

:::warning[⚠️ Common mistakes]
If a chart's vertical axis does not start at 0, the visual gap gets exaggerated and readers can easily misread the real difference. Before making a chart, glance at the scale of the vertical axis and, if necessary, set it to start at 0 by hand.
:::

:::example[📝 Example 1: Which chart fits this question?]
**Task**: A dataset records the monthly customer numbers for one shop over the 12 months of last year. You want to tell your manager “there are lots of visitors in summer and clearly fewer in winter”. Which chart fits?

**Steps**:

1. What you want to express is “change over time” — a trend.
2. A line chart shows a trend most clearly, with months on the horizontal axis and customer numbers on the vertical axis.
3. A pie chart only fits shares, not trends; a column chart can work too, but a line chart conveys the trend more strongly.
4. You can label the highest and lowest months on the chart to make the point stand out.

**Answer**: Use a line chart with months 1 to 12 on the horizontal axis and customer numbers on the vertical axis, marking the summer peak and the winter trough.
:::

:::example[📝 Example 2: The number AI worked out looks wrong]
**Task**: You gave AI three days of sales — 3200, 4100 and 3750 — and asked for the total. It answered “11,150”. Is that right? What should you do?

**Steps**:

1. First add it up yourself: 3200 + 4100 = 7300; 7300 + 3750 = 11050.
2. Compare that with AI's answer of 11,150 — a difference of 100.
3. You have found it made a mistake: rather than just saying “you're wrong”, give it the correct calculation and see whether it can spot the problem itself.
4. From now on, for totals, ask AI to give you the formula instead (for example `=SUM(A2:A4)`), let the spreadsheet calculate, and check it once more yourself.

**Answer**: The answer should be 11,050; AI got it wrong. Always verify important numbers with a calculator or a spreadsheet formula — do not copy AI's result straight through.
:::

:::quiz[🧠 Quiz 5-4]
**1. Which kind of chart best shows a company's revenue over 12 months?**
- [x] Line chart
- [ ] Pie chart
- [ ] Scatter plot

> Explanation: Change over time is a trend, and a line chart shows it most clearly; a pie chart shows shares and is not suited to a trend over 12 consecutive months.

**2. AI works out for you that “the average is 8,500 a month”, but your data is revenue over 12 months. What is the safest thing to do?**
- [x] Work it out again yourself with a spreadsheet formula or a calculator
- [ ] Use it as it is
- [ ] Ask it again, and if the answer is the same, use it

> Explanation: AI is a text model and does not guarantee that its arithmetic is right. Asking again may just give the same wrong answer; you still need to check it yourself.

**3. To write a conclusion the reader understands at a glance, which of these is best?**
- [x] “In March the Taichung branch's sales were 18% lower than the previous month — the biggest drop.”
- [ ] “The data shows some changes.”
- [ ] “The chart is shown above.”

> Explanation: A good conclusion names the subject, gives the number and makes the point, so the reader does not have to guess again what the chart means.
:::

:::try[🧪 Try it]
Open your own spreadsheet (if you do not have one, knock together a small table with three columns: item, quantity, unit price). Pick a job you normally need a formula for: first describe it in your own words and ask AI to write the formula, then test it on three rows of data. Afterwards, paste an error message you do not understand to AI and ask it to explain it in plain words.
:::

:::challenge[🔥 Challenge]
Find a messy dataset you have on hand (a club member list or an event sign-up sheet, for example). Back it up first, then tidy it following the chapter's three rules (back up first, fix one kind of problem at a time, keep the original columns). When you are done, write up “the problems found” and “the formulas used” as two notes so you can reuse them next time you tidy a similar dataset.
:::

:::key[🔑 Key terms]
**SUMIFS**: adds up the cells that meet several conditions. **COUNTIF**: counts how many cells meet a condition. **IF**: returns different results depending on a condition. **XLOOKUP**: looks up a matching record in another sheet using a value. **Error messages** (such as #N/A, #VALUE!, #DIV/0!): tell you what kind of problem a formula has run into. **Dirty data**: data with inconsistent formats, stray spaces or duplicates. **Checking by hand**: recalculating another way to confirm that a number AI gave you is correct.
:::

:::exam[🏆 Chapter 5 exam]
**1. To add up the amounts in D2:D101 where column A equals “Kaohsiung”, which function should you use?**
- [x] SUMIFS
- [ ] COUNTIF
- [ ] IF

> Explanation: SUMIFS adds values that meet a condition; COUNTIF only counts, and IF only makes a conditional decision.

**2. When asking AI to write a formula, which of the following is the least necessary piece of information?**
- [x] What your star sign is
- [ ] Which worksheet and range the data is in
- [ ] What the condition is

> Explanation: A formula needs the data range and the conditions; your star sign has nothing to do with it.

**3. After receiving a formula from AI, what is the best next step?**
- [x] Try it on a small set of data whose answers you already know
- [ ] Apply it straight to the whole sheet
- [ ] Share it with a colleague first

> Explanation: Testing it on a small sample first confirms that the range and conditions are right, and only then should you apply it to the whole sheet.

**4. What does #VALUE! usually mean?**
- [x] The data type is wrong — for example, text sits where a number should be
- [ ] The data being looked for cannot be found
- [ ] Dividing by zero

> Explanation: #VALUE! means the calculation ran into a data type it cannot handle; go back and check the content and format of that cell.

**5. What is the most common cause of #REF! in a formula?**
- [x] The row or column being referenced has been deleted
- [ ] A function name is misspelled
- [ ] The denominator is 0

> Explanation: #REF! means a reference is no longer valid, most often because a column or row the formula refers to was deleted or moved.

**6. Before tidying a messy dataset, what should the first step be?**
- [x] Back up the original data first
- [ ] Merge all the cells first
- [ ] Clear all formatting first

> Explanation: You can only go back if you backed up first; merged cells make sorting and filtering harder.

**7. What is the better way to upload a CSV to AI and ask it to help tidy it?**
- [x] Ask it for the tidying steps and rules, apply them yourself, and keep the original file
- [ ] Let it rewrite the original file directly and download that
- [ ] Delete the original file and keep only AI's version

> Explanation: Asking AI for the rules and doing the work yourself keeps you in control of the data and stops you overwriting the original file by accident.

**8. What should be done to a “customer list” before uploading it?**
- [x] Mask personal details such as names, phone numbers and addresses first
- [ ] Upload it directly — only you can see it anyway
- [ ] Print the whole list out first

> Explanation: Personal information should be removed or replaced with codes before use, and you should check your company's rules on cloud tools first.

**9. Which kind of chart best shows a product's monthly sales over the past year?**
- [x] Line chart
- [ ] Pie chart
- [ ] Column chart

> Explanation: Change over 12 consecutive months is a trend; a line chart shows it at a glance, and a pie chart does not fit.

**10. Which of the following statements about AI doing calculations for you is correct?**
- [x] AI may get it wrong; important numbers should be checked with a formula or calculator yourself
- [ ] AI is a computer, so its arithmetic is always accurate
- [ ] If you ask a few more times, the answer is bound to be right

> Explanation: AI is good at producing text and does not guarantee correct arithmetic; important numbers must be checked by you.
:::
