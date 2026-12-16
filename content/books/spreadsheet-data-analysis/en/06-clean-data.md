---
title: 'Cleaning Data: Handling Duplicates, Blanks and Errors'
order: 6
level: 1
minutes: 20
summary: 'Where dirty data comes from, plus how to find and remove duplicates, clean up extra spaces, convert text to numbers, split columns with Text to Columns, and use data validation to prevent bad entries.'
---

:::note[📌 Chapter overview]
Before analyzing data, the most important skill is "getting the data clean". This chapter sorts out the most common kinds of dirty data and shows you how to handle them with a few simple tools.
:::

## 6-1 Why data gets "dirty"

Data is rarely perfect from the start. Common sources:

- Exported from another system (for example a store's cash register records)
- Copied and pasted from a web page or a document
- Several people entering the same table together
- Typos when typing by hand

**Common dirty data**

| Problem | Example | Effect |
| --- | --- | --- |
| Duplicates | The same purchase appears twice | The total comes out too high |
| Extra spaces | " Apple" and "Apple" | Lookups fail; grouping splits into two categories |
| Inconsistent formats | "Taipei" and "Taipei City" | Statistics get split apart |
| Numbers turned into text | "45" is text | The total comes out too low |
| Blank cells | Some fields are not filled in | The average is wrong |
| Typos | "Appel" | Can't be matched to the right product |

The rule for handling it is simple: **clean first, then analyze**. If you start calculating averages while the data still has duplicates, the result will definitely be wrong.

:::tip[💡 Quick tip]
Before cleaning, **make a copy of the original data** (for example, add a worksheet called "Raw data"), so you can restore it if you mess it up.
:::

:::warning[⚠️ Common mistake]
Editing the original data directly and forgetting to back it up leaves you unable to tell which copy is right in the end. Make it a habit: the original data is read-only, and you save the cleaned version separately.
:::

:::example[📝 Example 1: Spot the possible problem]
**Task**: In a shopping list, one entry says "Apple" and another says "Apple " (with one extra space after it). What happens when you analyze it?

**Steps**:

1. The spreadsheet sees them as two different pieces of text.
2. When you use `COUNTIF` to count "Apple", it counts one too few.
3. When you group them in a pivot table, two groups appear.

**Answer**: They are treated as two different items, so the statistics come out wrong.
:::

:::example[📝 Example 2: The total is double what it should be]
**Task**: A spending sheet of 10 entries adds up to much more than you expected. What should you check first?

**Steps**:

1. Count the entries first: how many are there really? (Duplicates get counted too.)
2. Use COUNTIF or the "Duplicate Values" conditional format to check for duplicates.
3. Check whether any blank rows got included in the total.

**Answer**: First check whether there is any duplicate data.
:::

:::quiz[🧠 Quiz 6-1]
**1. Which of these is a "dirty data" problem?**
- [x] The same record appears more than once
- [ ] The table has pretty colors
- [ ] The column titles are bold

> Explanation: Duplicates, blanks and inconsistent formats are dirty data; colors and bold are just formatting.

**2. What should you do before analyzing data?**
- [x] Clean the data, and keep a copy of the original data
- [ ] Delete the whole table
- [ ] Hide all the columns

> Explanation: Clean the data first and keep the original data, so later you can tell what is right and what is wrong.

**3. What does the spreadsheet treat "Apple" and "Apple " as?**
- [x] Two different pieces of text
- [ ] The same item
- [ ] Numbers

> Explanation: One extra space makes it different text, so it is counted as two separate items.

:::

## 6-2 Finding and removing duplicates

**Method 1: the Remove Duplicates tool**

1. Select the data range including the headers.
2. Go to "Data → Remove Duplicates" (Google Sheets: "Data → Data cleanup → Remove duplicates").
3. Tick the columns to use when deciding what counts as a "duplicate".
4. Click OK, and the spreadsheet tells you how many entries it deleted.

**Method 2: flag them with COUNTIF**

Add a column next to the data and write:

```
=COUNTIF($A$2:$A$100, A2)
```

A result greater than 1 means this value appears more than once. Then use a filter to find the rows greater than 1.

**Method 3: conditional formatting**

Select the column → "Conditional Formatting → Duplicate Values", and the duplicate cells change color.

:::tip[💡 Quick tip]
A "duplicate" isn't always a bad thing. For example, if the same customer comes to the store twice, their name repeating is normal. To decide whether something is a duplicate, use "the whole record is the same" (for example the date, item and amount columns are all the same).
:::

:::warning[⚠️ Common mistake]
Before removing duplicates, use `COUNTIF` to see which ones are duplicated and how many there are; clicking straight away might delete important data.
:::

:::example[📝 Example 1: Is this really a duplicate?]
**Task**: In a customer list, "Wang Xiaoming" appears twice. Is that definitely a duplicate error?

**Steps**:

1. Check the other columns: are the two records exactly the same?
2. If the phone number and address are the same too, it is very likely a duplicate.
3. If the phone numbers differ, it may just be two people with the same name.

**Answer**: Not necessarily — it depends on whether the other columns are the same too.
:::

:::example[📝 Example 2: Flag duplicate items]
**Task**: Column A is the item, and you want column B to flag "this item appears twice or more". How do you write the formula in B2?

**Steps**:

1. Use `COUNTIF` to count how many times each item appears.
2. Fix the range: `$A$2:$A$100`.
3. In B2 write `=COUNTIF($A$2:$A$100, A2)`; a result greater than 1 means it is a duplicate.

**Answer**: `=COUNTIF($A$2:$A$100, A2)`, then find the duplicates by looking for results greater than 1.
:::

:::quiz[🧠 Quiz 6-2]
**1. Which feature in a spreadsheet can delete duplicate data directly?**
- [x] Data → Remove Duplicates
- [ ] Insert → Column
- [ ] Format → Font

> Explanation: Data → Remove Duplicates deletes whole duplicate records.

**2. What does it mean when `=COUNTIF($A$2:$A$100, A2)` returns more than 1?**
- [x] This value appears more than once
- [ ] This value is blank
- [ ] This cell's column is too narrow

> Explanation: COUNTIF counts how many times the value appears; a result greater than 1 means it appears more than once.

**3. You see two records with the same name. What should you do?**
- [x] Check whether the other columns are the same too
- [ ] Delete one of them right away
- [ ] Hide the column

> Explanation: You have to check whether the other columns (phone, address) are the same too before deciding it is a duplicate.

:::

## 6-3 Cleaning text and types

| Problem to handle | Tool | Example |
| --- | --- | --- |
| Extra spaces at the start and end | `TRIM` | `=TRIM(A2)` |
| Invisible strange characters | `CLEAN` | `=CLEAN(A2)` |
| Text to number | `VALUE` or "paste values" | `=VALUE(A2)` |
| Split text apart | Text to Columns | "Wang Xiaoming,88" split into two columns |
| Find and replace | `Ctrl+H` | Change "Taipei City" to "Taipei" |
| Make everything uppercase / lowercase | `UPPER` / `LOWER` | `=UPPER(A2)` |

**How to use Text to Columns**:

1. Select the column you want to split.
2. Go to "Data → Text to Columns" (Google Sheets: "Data → Split text to columns").
3. Choose which character separates the parts (comma, space...).
4. When finished, it splits into two adjacent columns.

**The fastest way to turn text into numbers**: select the column → "Data → Text to Columns" and just click Finish; it often converts to numbers automatically. Or use "Paste Special → Operations → Multiply by 1".

:::tip[💡 Quick tip]
`Ctrl+H` can replace all the wrong text in the whole sheet at once. Before replacing, use "Find All" to see how many matches there are and make sure you don't hit anything you didn't mean to.
:::

:::warning[⚠️ Common mistake]
If you don't pay attention to the "match entire cell contents" or "match case" options when replacing, you may change other content by mistake. Check the scope before you click.
:::

:::example[📝 Example 1: Turn "text numbers" into numbers]
**Task**: The numbers in column A were copied from a system, they are left-aligned, and `SUM` gives 0. How do you fix it?

**Steps**:

1. These numbers are text.
2. In a column next to them write `=VALUE(A2)` and fill down.
3. Copy the new values → "Paste Special → Values" to overwrite the original data.

**Answer**: Use `=VALUE(A2)` to turn them into numbers, then paste them back.
:::

:::example[📝 Example 2: Split one line into two columns]
**Task**: Column A contains "Wang Xiaoming,88". You want the name in column B and the score in column C. How do you do it?

**Steps**:

1. Select column A.
2. "Data → Text to Columns".
3. Choose "Comma" as the delimiter.
4. Confirm, and it splits into columns B and C.

**Answer**: Use Text to Columns with "Comma" as the delimiter.
:::

:::quiz[🧠 Quiz 6-3]
**1. Which function clears the spaces at the start and end of text?**
- [x] `TRIM`
- [ ] `CLEAN`
- [ ] `LOWER`

> Explanation: `TRIM` clears the extra spaces at the front and back of text.

**2. Which tool splits "Wang Xiaoming,88" into two columns?**
- [x] Text to Columns
- [ ] Conditional formatting
- [ ] AutoSum

> Explanation: Text to Columns can split text by a delimiter such as a comma.

**3. What is the fastest way to change every "Taipei City" in the whole sheet to "Taipei"?**
- [x] Ctrl+H find and replace
- [ ] Change them cell by cell
- [ ] Move them to another worksheet

> Explanation: `Ctrl+H` find and replace can change the text across the whole sheet at once.

:::

## 6-4 Validation and preventing mistakes

Rather than cleaning data afterwards, it is better to have people enter the right data from the start.

**Data validation** (Excel: "Data → Data Validation"; Google Sheets: "Data → Data validation"):

| What you want to restrict | Rule setting |
| --- | --- |
| Pick only from a list | Allow "List", enter: Male,Female (or select a range) |
| The number must be within a range | Allow "Decimal/Whole number", between 0 and 100 |
| The date can't be later than today | Allow "Date", less than or equal to today |
| Can't be left blank | Untick "Ignore blank" |

**Check for blanks with conditional formatting**: select the range, set "Blanks" → color, and you can see at a glance where something wasn't filled in.

**Checking the data**: before writing an analysis report, do two small checks:

1. **Count check**: does `COUNTA(A2:A100)` (how many non-blank cells there are) match the number you expect?
2. **Total check**: does the total of the detail match the total in the system?

:::tip[💡 Quick tip]
Put the input list on another worksheet (for example an "Options" worksheet) and point the validation list at that range; later, to add an option you only change that sheet, not the formula.
:::

:::warning[⚠️ Common mistake]
Data validation only prevents wrong entries from now on; data already entered is not checked. After you set it up, check the old data again too.
:::

:::example[📝 Example 1: Restrict a drop-down list]
**Task**: Mei wants the "Gender" column to allow only "Male" or "Female". How should she do it?

**Steps**:

1. Select the Gender column.
2. "Data → Data Validation".
3. Choose "List" for what is allowed, and enter "Male,Female".
4. Click OK.

**Answer**: Use data validation, set it to "List", and fill in the two options.
:::

:::example[📝 Example 2: Check the number of entries]
**Task**: Hua has put together a list of 50 orders and isn't sure whether any are missing. How can he check quickly?

**Steps**:

1. In a blank cell write `=COUNTA(A2:A100)` to count how many are non-blank.
2. If the number isn't 50, some are missing or duplicated.
3. Look further to find them.

**Answer**: Use `COUNTA` to count the actual entries and compare with 50.
:::

:::quiz[🧠 Quiz 6-4]
**1. To make the "Gender" column allow only "Male" or "Female", which feature should you use?**
- [x] Data validation → List
- [ ] Conditional formatting
- [ ] Text to Columns

> Explanation: The "List" option in data validation restricts entries to specific choices.

**2. Which function can check how many non-blank records there actually are?**
- [x] `COUNTA`
- [ ] `AVERAGE`
- [ ] `MAX`

> Explanation: `COUNTA` counts how many cells in the range are not blank.

**3. What can data validation prevent?**
- [x] Wrong entries typed in later on
- [ ] Typos that were already entered
- [ ] Losing the file

> Explanation: Data validation only prevents wrong entries typed in later; data already entered is not affected.

:::

:::try[🧪 Try it]
Open a list you have put together before and do three things in order: use `TRIM` to clear spaces in the text, use conditional formatting to flag duplicate values, and use `COUNTA` to count the total number of entries. Write down the number of entries before and after.
:::

:::challenge[🔥 Challenge]
Design a "class roster" worksheet with the columns seat number, name, gender, birthday and phone. Set a drop-down list for gender, set a whole-number validation from 1 to 50 for the seat number, and use conditional formatting to mark unfilled cells in yellow.
:::

:::key[🔑 Key terms]
**Dirty data**: data with problems such as duplicates, blanks or inconsistent formats. **Remove Duplicates**: a feature that deletes whole duplicate records. **TRIM**: a function that removes extra spaces at the start and end of text. **Text to Columns**: a tool that splits the text in one cell into several columns using a delimiter. **VALUE**: a function that turns text into a number. **Data validation**: a feature that restricts what can be entered in a cell. **COUNTA**: counts how many non-blank cells are in a range. **Reconciliation**: comparing counts or totals to check that they agree.
:::

:::exam[🏆 Chapter 6 exam]
**1. Before analyzing data, what is the most important step?**
- [x] Clean the data first
- [ ] Make the font bigger first
- [ ] Color the table first

> Explanation: Cleaning the data first is the most important first step of analysis.

**2. Which feature deletes whole duplicate records?**
- [x] Data → Remove Duplicates
- [ ] Format → Font
- [ ] View → Freeze Panes

> Explanation: Data → Remove Duplicates.

**3. Which function clears the spaces at the start and end of text?**
- [x] `TRIM`
- [ ] `SUM`
- [ ] `DATE`

> Explanation: `TRIM` is the function that clears extra spaces.

**4. To count how many times a value appears in a range, which do you use?**
- [x] `COUNTIF`
- [ ] `COUNT`
- [ ] `MAX`

> Explanation: `COUNTIF` is a conditional count.

**5. Which tool splits "Wang Xiaoming,88" into two columns?**
- [x] Text to Columns
- [ ] Conditional formatting
- [ ] Data validation

> Explanation: Text to Columns can split it at the comma.

**6. What is the fastest way to fix a typo everywhere in the whole sheet?**
- [x] Ctrl+H find and replace
- [ ] Change them by hand one cell at a time
- [ ] Delete the whole column and retype it

> Explanation: `Ctrl+H` find and replace is the fastest way.

**7. To restrict a column to only "Male" or "Female", which should you use?**
- [x] The "List" option in data validation
- [ ] Conditional formatting
- [ ] AutoFilter

> Explanation: The "List" option in data validation restricts the choices.

**8. Which function can work out how many cells are not blank?**
- [x] `COUNTA`
- [ ] `AVERAGE`
- [ ] `SUM`

> Explanation: `COUNTA` counts non-blank cells.

**9. Numbers copied from a system add up to 0. What is the most likely cause?**
- [x] Those numbers are stored as text
- [ ] The numbers are too large
- [ ] The column is too narrow

> Explanation: If the numbers are stored as text, the total comes out as 0.

**10. Must "duplicate data" always be deleted?**
- [x] Not necessarily — it depends on whether the other columns are the same too
- [ ] Always; delete as soon as you see it
- [ ] Never pay attention to it

> Explanation: Check whether the other columns are the same too; don't delete as soon as you see it.

:::
