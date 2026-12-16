---
title: 'What Is a Spreadsheet? Opening Your First Sheet'
order: 1
level: 1
minutes: 18
summary: 'What a spreadsheet can do, where the workbook, worksheet, columns, rows and cells are, and how to enter, save and move your first data.'
---

:::note[📌 Chapter overview]
This chapter starts by getting to know what a spreadsheet looks like: a big grid of cells formed by columns and rows crossing each other. We will open a blank spreadsheet, enter our first piece of data, save the file, and then learn how to select and move cells.
:::

## 1-1 What can a spreadsheet do?

**A spreadsheet is a "table that can do math."** You type text or numbers into cells, and you can also write "formulas" in cells; once a formula is written, whenever a number changes, the result updates automatically.

The things spreadsheets are used for most:

| Use | Example |
| --- | --- |
| Bookkeeping and budgets | Record daily spending and total up how much this month cost |
| Grades and lists | List the whole class's scores, work out averages and rankings |
| Lists | Shopping lists, to-do lists, inventory lists |
| Plans | Travel itineraries, project schedules, menus |
| Analyzing data | Find "which product makes the most money" from a pile of sales records |

The "does math" part is what makes a spreadsheet so valuable. Imagine you have a class grade sheet: once you write "average score = total ÷ number of students" in a cell, no matter whose score changes later, the average recalculates immediately — no need to reach for a calculator again.

**The difference between word processors and spreadsheets**

| What you want to do | Word processor (e.g. Word) | Spreadsheet (e.g. Excel, Google Sheets) |
| --- | --- | --- |
| Write an essay | Very good at it | Possible, but hard to read |
| Add up a pile of numbers | You have to do it yourself | Write a formula once, it calculates for you |
| Recalculate when a number changes | Edit by hand | Updates automatically |
| Sort and filter data | Not convenient | Done in two or three clicks |

:::tip[💡 Quick tip]
Two common free choices: **Google Sheets** (used in a browser, nothing to install, saves automatically) and **Microsoft Excel** (the classic desktop program, which also has an online version). The steps in this book are almost the same in both; when a menu name differs, we'll mention both.
:::

:::warning[⚠️ Common mistake]
A spreadsheet only calculates "according to the formula you wrote" — it doesn't guess what you mean. So putting data in the right place and writing formulas correctly matters more than memorizing lots of features.
:::

:::example[📝 Example 1: What did the spreadsheet do for you?]
**Task**: Xiaoya wants to work out the English quiz scores of 30 classmates. She used to add them up one by one on a calculator, then switched to a spreadsheet. Which two things did switching to a spreadsheet save her from?

**Steps**:

1. Enter the 30 scores into the cells.
2. In one cell write `=SUM(B2:B31)` to get the total at once.
3. If a classmate's score is corrected later, the total and average update automatically.

**Answer**: She no longer has to calculate the total by hand, and she no longer has to recalculate when a score changes.
:::

:::example[📝 Example 2: Which program should this job use?]
**Task**: Ming wants to write a 300-word letter to a friend. Should he use a word processor or a spreadsheet?

**Steps**:

1. The content is a piece of writing; the point is expressing words.
2. There are no numbers that need a lot of calculation.
3. Word processors are suited to long text; spreadsheets are suited to tables and calculations.

**Answer**: A word processor.
:::

:::quiz[🧠 Quiz 1-1]
**1. What is a spreadsheet best at?**
- [x] Adding up many numbers and updating the result automatically
- [ ] Playing music
- [ ] Editing videos

> Explanation: A spreadsheet calculates and updates automatically with formulas — that is its biggest difference from a word processor.

**2. Which of these is best done with a spreadsheet?**
- [x] Recording daily spending and working out the monthly total
- [ ] Writing a novel
- [ ] Painting a watercolor picture

> Explanation: Keeping a spending record needs a lot of adding up and calculation, which is exactly what a spreadsheet is good at.

**3. Why do we say a spreadsheet "recalculates automatically"?**
- [x] Because it uses formulas that refer to cells, so a changed number updates the result
- [ ] Because it has a built-in calculator button you press yourself
- [ ] Because it looks answers up on the internet

> Explanation: Formulas refer to cell addresses, so when a number in a cell changes, the result is recalculated.

:::

## 1-2 Getting to know the screen: workbook, worksheet, column, row and cell

When you open a spreadsheet program, the screen is mainly made up of these parts:

| Name | What it looks like | What it means |
| --- | --- | --- |
| **Workbook** | The whole file | One file, which can contain several worksheets |
| **Worksheet** | A tab along the bottom | The big grid you actually write data in, like a sheet of paper |
| **Column** | Labelled with letters A, B, C... along the top | A vertical run of cells; the 1st column is A, the 2nd is B |
| **Row** | Labelled with numbers 1, 2, 3... on the left | A horizontal run of cells; the 1st row is 1, the 2nd is 2 |
| **Cell** | The box where a column and a row meet | The smallest box; one cell holds one piece of data |
| **Address** | `A1` in the top-left corner | The "which column, which row" name |

The column letters and the row numbers together make up a **cell address**: the column letter comes first, the row number after. For example, **B3** is the cell in column B, row 3.

A simple map of positions (`A1` to `C3`):

| | A | B | C |
| --- | --- | --- | --- |
| **1** | A1 | B1 | C1 |
| **2** | A2 | B2 | C2 |
| **3** | A3 | B3 | C3 |

The most basic action: **click a cell and the "Name Box" in the top-left corner shows its address**.

:::tip[💡 Quick tip]
Want to know what a cell is called? Click it and look at the address box in the top-left corner. When writing formulas, clicking a cell is faster and less error-prone than memorizing its address.
:::

:::warning[⚠️ Common mistake]
Put only one thing in a cell. Don't type "name, phone, address" all into one cell, and don't add a unit after a number (like typing "500 dollars") — otherwise the spreadsheet treats it as text and won't calculate with it.
:::

:::example[📝 Example 1: Say the cell address]
**Task**: A piece of data is in "column C, row 8". What is its address?

**Steps**:

1. Column letter first: C.
2. Row number after: 8.
3. Put them together to get the address.

**Answer**: C8.
:::

:::example[📝 Example 2: Decide how data should be split into cells]
**Task**: Ling typed "Wang Xiaoming 0912-345-678" into cell A2. What is wrong with that?

**Steps**:

1. One cell holds two things at once: a name and a phone number.
2. Later, if you only want the phone number (for example to send a notice), you'll have to split it apart by hand.
3. The name should go in A2 and the phone number in B2, in two separate cells.

**Answer**: Putting two kinds of data in one cell makes later analysis awkward; they should be in separate columns.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which position does the address "C5" stand for?**
- [x] Column C, row 5
- [ ] Row C, column 5
- [ ] The 5th worksheet

> Explanation: A spreadsheet address puts the column letter first and the row number second, so C5 means column C, row 5.

**2. What is a spreadsheet file called?**
- [x] Workbook
- [ ] Cell
- [ ] Column

> Explanation: A spreadsheet file is called a workbook, and it can contain several worksheets.

**3. In a spreadsheet, what is a vertical run of cells called?**
- [x] Column
- [ ] Row
- [ ] Worksheet

> Explanation: A vertical run of cells is a column (labelled with letters), and a horizontal run is a row (labelled with numbers).

:::

## 1-3 Entering your first data and saving

The basic actions for entering data:

| What you want to do | How to do it |
| --- | --- |
| Type in a cell | Click the cell and type |
| Confirm the entry and move to the next cell | Press `Enter` (down) or `Tab` (right) |
| Change the existing content in a cell | Click the cell and type again; or press `F2` (double-clicking also works) to edit |
| Clear a cell | Select the cell and press `Delete` or `Backspace` |
| Undo the last step | Press `Ctrl+Z` (Mac: `⌘+Z`) |
| Save | Excel: press `Ctrl+S`; Google Sheets: saves automatically |

Now let's make a small spending record. Enter the following into the first worksheet in order:

| | A | B | C |
| --- | --- | --- | --- |
| **1** | Date | Item | Amount |
| **2** | 12/1 | Breakfast | 45 |
| **3** | 12/1 | Lunch | 80 |
| **4** | 12/2 | Breakfast | 50 |

After entering, remember to give the file a name, for example "December spending". In Excel use "File → Save As"; in Google Sheets click the file name in the top-left corner to rename it.

:::tip[💡 Quick tip]
After you finish a cell, pressing `Tab` moves right, and pressing `Enter` goes back to the next row of the same column. Very handy when typing a whole table — no need to keep reaching for the mouse.
:::

:::warning[⚠️ Common mistake]
When you type a date, if it shows up as a strange number (for example 45566), that means the cell has a "date serial number" number format — it's not a typing mistake. Change the cell's format back to "Date" and it will display normally.
:::

:::example[📝 Example 1: Which key should be pressed?]
**Task**: Qiang just finished typing "Breakfast" in a cell and wants to type "45" in the cell to its right. Which key should he press?

**Steps**:

1. The next cell to the right → look at the direction of `Tab` on the keyboard.
2. `Enter` goes down, `Tab` goes right.

**Answer**: Press `Tab`.
:::

:::example[📝 Example 2: What if you typed something wrong by accident?]
**Task**: Mei typed "Lunch 80 dollars" but it came out as "Lunch 800 dollars". How should she fix it?

**Steps**:

1. Click the cell with the mistake.
2. Type the correct content again (or press `F2` to edit).
3. Press `Enter` to confirm.
4. If you really can't fix it, press `Ctrl+Z` to undo the last step.

**Answer**: Retype it or press `F2` to edit; if needed, press `Ctrl+Z` to undo.
:::

:::quiz[🧠 Quiz 1-3]
**1. After finishing a cell, which key moves down to the next cell?**
- [x] `Enter`
- [ ] `Tab`
- [ ] `Esc`

> Explanation: `Enter` moves down and `Tab` moves right; these are the two keys you use most when typing a table.

**2. To save in Excel, which key combination can you press?**
- [x] `Ctrl+S`
- [ ] `Ctrl+P`
- [ ] `Ctrl+F`

> Explanation: `Ctrl+S` saves; `Ctrl+P` prints and `Ctrl+F` finds.

**3. You made a mistake and want to go back one step. What should you do?**
- [x] Press `Ctrl+Z` to undo
- [ ] Close the program without saving
- [ ] Restart the computer

> Explanation: `Ctrl+Z` is undo; it takes you back to the previous action.

:::

## 1-4 Selecting, copying, moving and inserting

To move data around, you first need to know how to "select":

| What you want to select | How |
| --- | --- |
| One cell | Click it |
| A block of adjacent cells | Hold the mouse button and drag from top-left to bottom-right |
| A whole row | Click the row number on the left (for example "3") |
| A whole column | Click the column letter at the top (for example "B") |
| All cells | Press `Ctrl+A` (or click the corner where the column and row headers meet) |

Once you have selected:

| What you want to do | How |
| --- | --- |
| Copy | Press `Ctrl+C`, then click the target cell and press `Ctrl+V` |
| Cut (move) | Press `Ctrl+X`, then click the target cell and press `Ctrl+V` |
| Insert a row | Right-click a row number on the left → "Insert" |
| Delete a row | Right-click a row number on the left → "Delete" |
| Add a worksheet | Click the "+" next to the tabs at the bottom |
| Rename a worksheet | Right-click the tab at the bottom → "Rename" |

:::tip[💡 Quick tip]
`Ctrl+Z` can undo most actions, including deleting a whole row by accident. So don't be too nervous before deleting something — but after undoing, check that the content really came back.
:::

:::warning[⚠️ Common mistake]
When you copy a cell, the addresses inside formulas change along with it (Chapter 3 explains this in detail). If you only want to "paste the values", use "Paste Special → Values", and the formula won't come along.
:::

:::example[📝 Example 1: Move a row of data somewhere else]
**Task**: Wen's "Lunch" row is in row 3, and she wants to move it to row 6. How should she do it?

**Steps**:

1. Click the row number of row 3 to select the whole row.
2. Press `Ctrl+X` (cut).
3. Click the row number of row 6 and press `Ctrl+V` (paste).

**Answer**: Select row 3 → cut → select row 6 → paste.
:::

:::example[📝 Example 2: One extra copy of the data]
**Task**: Hai entered "12/1 Breakfast 45" twice by mistake, in row 2 and row 3. He wants to delete the extra row. How should he do it?

**Steps**:

1. First check which row is the extra one (row 3).
2. Right-click the row number of row 3.
3. Choose "Delete".

**Answer**: Right-click the row number of row 3 → "Delete".
:::

:::quiz[🧠 Quiz 1-4]
**1. To select a whole column, where should you click?**
- [x] The column letter at the top
- [ ] The row number on the left
- [ ] The tab at the bottom

> Explanation: The column letters are at the top (A, B, C, ...); click one to select the whole column.

**2. What is the keyboard shortcut for copying data?**
- [x] `Ctrl+C`
- [ ] `Ctrl+V`
- [ ] `Ctrl+X`

> Explanation: `Ctrl+C` copies, `Ctrl+V` pastes and `Ctrl+X` cuts.

**3. How can you add a new worksheet at the bottom?**
- [x] Click the "+" next to the tabs
- [ ] Press `Ctrl+S`
- [ ] Type "new worksheet" in a cell

> Explanation: The `+` next to the tabs at the bottom adds a new worksheet.

:::

:::try[🧪 Try it]
Open a blank spreadsheet and enter the small table from earlier in this chapter: column A is "Date", column B is "Item" and column C is "Amount". Enter three records, rename the worksheet to "My spending record", then save the file.
:::

:::challenge[🔥 Challenge]
In a small block of cells from A1 to C4, make a "Shopping list": the columns are "Item", "Unit price" and "Quantity". Enter five things, and using only copy, paste and insert row, arrange the data into a neat table.
:::

:::key[🔑 Key terms]
**Spreadsheet**: software that uses a grid of columns and rows to enter, calculate and organize data. **Workbook**: a spreadsheet file, which can contain several worksheets. **Worksheet**: one tab inside a workbook. **Column**: a vertical run of cells, labelled with letters. **Row**: a horizontal run of cells, labelled with numbers. **Cell**: the box where a column and a row meet. **Address**: the name of a cell, for example B3. **Formula**: a calculation that starts with an equals sign and calculates automatically.
:::

:::exam[🏆 Chapter 1 exam]
**1. What is the main benefit of a spreadsheet?**
- [x] It calculates automatically with formulas, so the result updates when a number changes
- [ ] It can play music
- [ ] It can draw illustrations

> Explanation: Formulas calculate and update automatically, which is the most valuable thing about a spreadsheet.

**2. Which column and row is the address "B2"?**
- [x] Column B, row 2
- [ ] Row B, column 2
- [ ] The 2nd worksheet

> Explanation: The column letter B comes first and the row number 2 comes second, so it is column B, row 2.

**3. How many cells should one student's one score use?**
- [x] One cell holds only one piece of data
- [ ] Cram several items into the same cell
- [ ] Type twice in the same cell

> Explanation: Put only one piece of data in each cell, so that sorting, filtering and calculation work properly.

**4. After finishing a cell, which key moves right to the next cell?**
- [x] `Tab`
- [ ] `Enter`
- [ ] `Esc`

> Explanation: `Tab` moves right and `Enter` moves down.

**5. Which key undoes the last step?**
- [x] `Ctrl+Z`
- [ ] `Ctrl+P`
- [ ] `Ctrl+N`

> Explanation: `Ctrl+Z` is the undo key.

**6. What is a spreadsheet file called?**
- [x] Workbook
- [ ] Worksheet
- [ ] Cell

> Explanation: The file is called a workbook; the tabs inside it are worksheets.

**7. What does a tab at the bottom represent?**
- [x] One worksheet
- [ ] One workbook
- [ ] One column

> Explanation: Each tab at the bottom is one worksheet.

**8. To select a whole row, where should you click?**
- [x] The row number on the left
- [ ] The column letter at the top
- [ ] The tab at the bottom

> Explanation: The row numbers on the left select a whole row.

**9. What happens if you type "dollars" right after a number?**
- [x] The spreadsheet treats it as text, so it cannot be used in calculations
- [ ] The spreadsheet adds it up automatically
- [ ] The spreadsheet deletes it automatically

> Explanation: Typing "dollars" right after a number makes the spreadsheet treat it as text, so it cannot be used in calculations.

**10. What is the undo key `Ctrl+Z` mainly used for?**
- [x] Going back to the previous action
- [ ] Saving
- [ ] Printing

> Explanation: `Ctrl+Z` is used to undo the previous action.

:::
