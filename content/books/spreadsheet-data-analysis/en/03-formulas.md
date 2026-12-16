---
title: 'Getting Started with Formulas: Let the Spreadsheet Do the Math'
order: 3
level: 1
minutes: 22
summary: 'Start your first formula with an equals sign, learn to add, subtract, multiply and divide, refer to cells by their addresses, copy formulas and use common functions such as SUM and AVERAGE, and understand error messages.'
---

:::note[📌 Chapter overview]
What really makes a spreadsheet powerful is "formulas". In this chapter we start with the simplest addition and work step by step up to writing formulas, copying formulas, and using a few of the most common functions to calculate over a large block of data.
:::

## 3-1 Your first formula: it starts with an equals sign

In a spreadsheet, as soon as what you type into a cell **starts with an equals sign `=`**, it is treated as a formula and calculated.

For example, in cell C2 type

```
=A2+B2
```

After pressing `Enter`, C2 shows the result of adding the numbers in A2 and B2. If A2 is changed to another number later, C2 updates automatically too.

**Steps for writing a formula**

1. Click the cell where the result should appear.
2. Type `=`.
3. Type the calculation (you can type addresses directly, for example `A2+B2`; or click a cell, then type the operator).
4. Press `Enter` to confirm.

| What you type | What the cell shows | Notes |
| --- | --- | --- |
| `=5+3` | 8 | Calculates numbers directly |
| `=A2+B2` | The sum of A2 and B2 | Refers to cells |
| `=A2*2` | Twice A2 | Multiplies by 2 |

The formula appears in the **formula bar** at the top: click a cell that has a formula and you can see what it contains in the formula bar.

:::tip[💡 Quick tip]
When writing a formula, rather than typing "A2" yourself, **click directly on cell A2** — the address fills in automatically and the cell is outlined in color, so it's hard to make a typo.
:::

:::warning[⚠️ Common mistake]
If you forget to type the equals sign `=` first, the spreadsheet treats "A2+B2" as ordinary text and doesn't calculate it. If a cell shows "A2+B2" itself, that means you forgot the equals sign.
:::

:::example[📝 Example 1: Write your first formula]
**Task**: A2 is 45 and B2 is 1. You want C2 to show the result of adding them. What should you type in C2?

**Steps**:

1. Click C2.
2. Type `=`.
3. Type `A2+B2`.
4. Press `Enter`; C2 shows 46.

**Answer**: Type `=A2+B2` in C2.
:::

:::example[📝 Example 2: A formula or text?]
**Task**: Qiang typed "A2+B2" in D2, and D2 just shows that text. What did he leave out?

**Steps**:

1. What's shown is the text "A2+B2" → it was treated as text.
2. Because there's no equals sign at the start.
3. Add an equals sign at the front and it will calculate.

**Answer**: He forgot the equals sign at the start; it should be `=A2+B2`.
:::

:::quiz[🧠 Quiz 3-1]
**1. In a spreadsheet, what symbol must a formula always start with?**
- [x] `=`
- [ ] `+`
- [ ] `#`

> Explanation: Only when what you type starts with `=` does the spreadsheet treat it as a formula and calculate it.

**2. After you type `=A2+B2` in C2, what does C2 show?**
- [x] The result of adding the numbers in A2 and B2
- [ ] The text "A2+B2"
- [ ] Nothing

> Explanation: The formula calculates the sum of A2 and B2 instead of displaying that text.

**3. Where can you see which formula a cell uses?**
- [x] In the formula bar at the top
- [ ] In the status bar at the bottom left
- [ ] In the window title

> Explanation: Click a cell and the formula bar at the top shows the formula it uses.

:::

## 3-2 Addition, subtraction, multiplication, division and parentheses

The four arithmetic operators in a spreadsheet are a little different from a calculator's:

| Operation | Symbol | Example | Result |
| --- | --- | --- | --- |
| Add | `+` | `=10+5` | 15 |
| Subtract | `-` | `=10-5` | 5 |
| Multiply | `*` | `=10*5` | 50 |
| Divide | `/` | `=10/4` | 2.5 |
| Power | `^` | `=2^3` | 8 |

**Multiplication and division first, then addition and subtraction**: just like in elementary school math, the spreadsheet does multiplication and division before addition and subtraction.

- `=2+3*4` → first 3×4 = 12, then add 2, giving 14.
- To do the addition first, use parentheses: `=(2+3)*4` → first 5, then ×4, giving 20.

**Calculating percentages**: "10%" is written as 0.1 in a formula; "20% off" means multiplying by 0.8.

| What you want to calculate | Formula |
| --- | --- |
| The price after 20% off (original price in A2) | `=A2*0.8` |
| Adding 5% tax | `=A2*1.05` |
| A 15% discount off the original price | `=A2*0.15` |

:::tip[💡 Quick tip]
If you're not sure the order is right, use more parentheses. `=(A2+B2)*0.05` is clearer than `=A2+B2*0.05`, and less likely to be written wrong.
:::

:::warning[⚠️ Common mistake]
The multiplication sign must be the asterisk `*`, not `×` as you would write with a pencil; the division sign is the slash `/`, not `÷`.
:::

:::example[📝 Example 1: Calculate a subtotal]
**Task**: A2 is the unit price 80 and B2 is the quantity 3. To work out the subtotal, how do you write the formula?

**Steps**:

1. Subtotal = unit price × quantity.
2. Multiplication uses `*`.
3. The formula is `=A2*B2`, giving 240.

**Answer**: `=A2*B2`.
:::

:::example[📝 Example 2: Add first, then take the discount]
**Task**: A2 is 500 and B2 is 300. You want the price after adding them and then taking 20% off. Which formula is right: `=A2+B2*0.8` or `=(A2+B2)*0.8`?

**Steps**:

1. Without parentheses, `=A2+B2*0.8` multiplies first: 300×0.8 = 240, then adds 500 to give 740 (wrong).
2. With parentheses, `=(A2+B2)*0.8` adds first: 800×0.8 = 640 (right).

**Answer**: `=(A2+B2)*0.8`.
:::

:::quiz[🧠 Quiz 3-2]
**1. Which symbol is "multiplication" in a spreadsheet?**
- [x] `*`
- [ ] `×`
- [ ] `x`

> Explanation: The multiplication sign in a spreadsheet is the asterisk `*`, not `×`.

**2. What is the result of `=2+3*4`?**
- [x] 14
- [ ] 20
- [ ] 9

> Explanation: Multiplication is done before addition: 3×4 = 12, then add 2 to get 14.

**3. To take 20% off the number in A2, how do you write the formula?**
- [x] `=A2*0.8`
- [ ] `=A2+0.8`
- [ ] `=A2-8`

> Explanation: 20% off means multiplying by 0.8, so the formula is `=A2*0.8`.

:::

## 3-3 References and copying: relative references

Copying a formula down is where a spreadsheet saves you the most work.

**How**: select the cell with the formula, move the mouse to the small square in the bottom-right corner (the **fill handle**), and when the cursor turns into a black cross, drag down.

For example, C2 has `=A2+B2`. Drag down to C3, and C3's formula automatically becomes `=A3+B3` — it cleverly shifts the row number along. This is called a **relative reference**.

| Where you copy to | The formula becomes |
| --- | --- |
| C2 (original) | `=A2+B2` |
| C3 | `=A3+B3` |
| C4 | `=A4+B4` |

**Fill quickly**: once the formula is written in C2, double-click the small square in the bottom-right corner, and it fills down automatically to the last row that has data.

**When you don't want the address to change**: put a dollar sign `$` before the column letter or row number (for example `$A$2`). This is called an **absolute reference**; Chapter 5 explains it in detail.

:::tip[💡 Quick tip]
After dragging, click one of the copied cells and look at the formula bar: it draws colored outlines matching the A2 and B2 in the formula, so you can see which cells the formula uses.
:::

:::warning[⚠️ Common mistake]
After writing a formula, don't move it with Cut — drag-fill or copy and paste is safer. Also, if the result after copying is the same everywhere, check whether the addresses got changed too far.
:::

:::example[📝 Example 1: Calculate a whole column at once]
**Task**: C2 already has `=A2+B2`. There are 20 rows of data. How do you calculate C3 to C21 all at once?

**Steps**:

1. Select C2.
2. Move the cursor to the small square in the bottom-right corner (a black cross).
3. Drag down to C21 (or double-click to fill automatically).

**Answer**: Drag the fill handle to C21; the formulas automatically become `=A3+B3`, `=A4+B4` and so on.
:::

:::example[📝 Example 2: Work out a column of discounted prices]
**Task**: Column B is the original price, and you want the 20%-off price in column C. After writing `=B2*0.8` in C2, how do you apply it to all of column C?

**Steps**:

1. Select C2.
2. Drag the small square in the bottom-right corner down to the last row.
3. Each cell becomes the matching row's `=B3*0.8`, `=B4*0.8` and so on.

**Answer**: Fill the formula in C2 down the column.
:::

:::quiz[🧠 Quiz 3-3]
**1. If you copy `=A2+B2` from C2 down to C3, what does the formula in C3 become?**
- [x] `=A3+B3`
- [ ] `=A2+B2`
- [ ] `=A2+B3`

> Explanation: A relative reference shifts with the row, so C3 becomes `=A3+B3`.

**2. When dragging to fill a formula down, which part of the cell do you grab?**
- [x] The small square in the bottom-right corner
- [ ] The top-left corner
- [ ] The exact center of the cell

> Explanation: The fill handle is the small square in the bottom-right corner of the cell; when the cursor becomes a black cross, you can drag it.

**3. What is a "relative reference"?**
- [x] When you copy a formula, the address shifts relative to where it moves
- [ ] An address that never changes
- [ ] A formula that can never be wrong

> Explanation: A relative reference means that when you copy the formula, the address shifts relative to where it moves.

:::

## 3-4 Common functions and understanding error messages

A **function** is a formula the spreadsheet has ready for you. The five most common statistical functions:

| Function | Meaning | Example |
| --- | --- | --- |
| `SUM` | Total | `=SUM(C2:C10)` |
| `AVERAGE` | Average | `=AVERAGE(C2:C10)` |
| `COUNT` | How many numbers | `=COUNT(C2:C10)` |
| `MAX` | Largest value | `=MAX(C2:C10)` |
| `MIN` | Smallest value | `=MIN(C2:C10)` |

A notation like `C2:C10` is called a **range**: all the cells from C2 to C10. The two ends are joined with a colon `:`.

**AutoSum**: put the cursor in the cell just below a column of data and click "Home → AutoSum (Σ)", and it writes `=SUM(...)` for you.

**Common error messages**

| Message | Meaning | What to do |
| --- | --- | --- |
| `#DIV/0!` | Dividing by 0 | Check whether the cell you are dividing by is 0 or blank |
| `#VALUE!` | Wrong type | Text may have been used in a calculation |
| `#NAME?` | Function name misspelled | Check the English spelling |
| `#REF!` | A referenced cell was deleted | Select the range again |
| `###` | Column too narrow | Just widen the column |

:::tip[💡 Quick tip]
Selecting a range with the mouse is the fastest way to write a formula: type `=SUM(`, then drag with the mouse from C2 to C10, and it fills in `C2:C10` automatically; then press `Enter`.
:::

:::warning[⚠️ Common mistake]
Seeing `###` does not mean the data is wrong — the column is just not wide enough. Widen the column and it goes back to normal. Don't rush to delete the data.
:::

:::example[📝 Example 1: Calculate the total and the average]
**Task**: B2 to B11 are the scores of 10 students. How do you write the formulas for the total and the average?

**Steps**:

1. Use `SUM` for the total: `=SUM(B2:B11)`.
2. Use `AVERAGE` for the average: `=AVERAGE(B2:B11)`.

**Answer**: Total `=SUM(B2:B11)`; average `=AVERAGE(B2:B11)`.
:::

:::example[📝 Example 2: Suddenly #DIV/0! appears]
**Task**: Mei wrote `=C2/B2` in D2, and it shows `#DIV/0!`. Why?

**Steps**:

1. `#DIV/0!` means dividing by 0.
2. In the division formula, the divisor is B2.
3. Check whether B2 is 0 or blank.

**Answer**: B2 is 0 or blank; once you fill in a number, the error goes away.
:::

:::quiz[🧠 Quiz 3-4]
**1. To add up B2 to B10, how do you write the formula?**
- [x] `=SUM(B2:B10)`
- [ ] `=AVERAGE(B2:B10)`
- [ ] `=SUM(B2+B10)`

> Explanation: A range is joined with a colon (B2:B10), and `SUM` adds it up.

**2. What does `#DIV/0!` mean?**
- [x] Division by 0
- [ ] A function name is misspelled
- [ ] The column is too narrow

> Explanation: `#DIV/0!` means the divisor is 0 or blank.

**3. What does it mean when a cell shows `###`?**
- [x] The column is too narrow
- [ ] The formula is wrong
- [ ] The number was too big and got deleted

> Explanation: `###` is not a data error — it just means the column is too narrow; widen it.

:::

:::try[🧪 Try it]
Make a "three-subject scores" sheet: column A name, column B Chinese, column C English, column D Math. In row 5 write "Total" and use `=SUM(B2:D2)` to work out the first student's total, then fill down. Finally use `AVERAGE` to work out the average.
:::

:::challenge[🔥 Challenge]
Make a "shopping list" with the columns "Item, Unit price, Quantity, Subtotal". Use `=B2*C2` to work out the subtotal, and in the last row use `=SUM(D2:D6)` to work out the total amount. Then think: if one item is 20% off, which column would you add a formula to, and what would the formula be?
:::

:::key[🔑 Key terms]
**Formula**: a calculation that starts with an equals sign and calculates automatically. **Operator**: the arithmetic symbols a spreadsheet uses (`+`, `-`, `*`, `/`, `^`). **Relative reference**: when a formula is copied, the address shifts relative to where it moves. **Absolute reference**: an address whose column or row is fixed with `$`, so it doesn't change when copied. **Range**: a block of cells joined by a colon, for example `C2:C10`. **Function**: a built-in calculation you can call by name, for example `SUM`. **Fill handle**: the small square at the bottom-right corner of a cell, which you drag to copy a formula. **Error message**: hints a spreadsheet shows such as `#DIV/0!` and `#VALUE!`.
:::

:::exam[🏆 Chapter 3 exam]
**1. What must a formula always start with?**
- [x] An equals sign `=`
- [ ] A plus sign `+`
- [ ] A hash sign `#`

> Explanation: A formula must start with an equals sign `=`.

**2. In a spreadsheet, which symbol is used for multiplication?**
- [x] `*`
- [ ] `×`
- [ ] `x`

> Explanation: The multiplication symbol is the asterisk `*`.

**3. What is the result of `=(2+3)*4`?**
- [x] 20
- [ ] 14
- [ ] 24

> Explanation: Do the parentheses first: 2+3 = 5, then multiply by 4 to get 20.

**4. If you copy `=A2+B2` from C2 down to C4, what does the formula in C4 become?**
- [x] `=A4+B4`
- [ ] `=A2+B2`
- [ ] `=A2+B4`

> Explanation: The relative reference shifts with the row number, so it becomes `=A4+B4`.

**5. Which function do you use to calculate the average of B2 to B20?**
- [x] `AVERAGE`
- [ ] `SUM`
- [ ] `COUNT`

> Explanation: The function for the average is `AVERAGE`.

**6. To fix an address so it doesn't change, which symbol do you put `$` in front of?**
- [x] The column letter or the row number
- [ ] The equals sign
- [ ] The colon

> Explanation: Putting `$` in front of the column letter or the row number fixes that part of the address.

**7. What kind of problem does `#VALUE!` usually mean?**
- [x] A wrong type — text may have been used in a calculation
- [ ] The column is too narrow
- [ ] The cell is locked

> Explanation: `#VALUE!` usually means a wrong type — for example, text was used in a calculation.

**8. When a cell shows `###`, what should you do first?**
- [x] Widen the column
- [ ] Delete the column
- [ ] Restart the computer

> Explanation: `###` means the column is too narrow; just widen the column.

**9. What is the fastest way to fill a formula down automatically?**
- [x] Double-click the small square in the bottom-right corner
- [ ] Type the formula again
- [ ] Press Ctrl+S

> Explanation: Double-click the small square in the bottom-right corner and the formula fills down automatically.

**10. What does the formula `=SUM(C2:C10)` do?**
- [x] Adds up the numbers from C2 to C10
- [ ] Multiplies C2 by C10
- [ ] Finds the largest value from C2 to C10

> Explanation: `SUM` adds up the numbers in the range.

:::
