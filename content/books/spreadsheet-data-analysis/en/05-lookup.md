---
title: 'Lookups and References: Linking Two Tables'
order: 5
level: 1
minutes: 20
summary: 'Learn absolute references and named ranges, use VLOOKUP, XLOOKUP and INDEX/MATCH to look up data in another table, and handle the #N/A error when a value is not found.'
---

:::note[📌 Chapter overview]
Real data is often split across two tables: one is "orders" and the other is a "price list". This chapter shows you how to make the spreadsheet match the two tables up automatically — type in a code, and the price and name appear on their own.
:::

## 5-1 Absolute references and named ranges

When you copy a formula, the address usually moves along (a relative reference). But some addresses you want to stay **fixed**, such as an exchange rate or a discount table. That's when you use the dollar sign `$`:

| How it is written | Does the column change when copied? | Does the row change when copied? |
| --- | --- | --- |
| `A2` | Yes | Yes |
| `$A$2` | No | No |
| `$A2` | No | Yes |
| `A$2` | Yes | No |

**`$A$2` is called an absolute reference**: no matter where the formula is copied, it always points to cell A2.

**Named range**: give a range a name. Select the range → type the name into the Name Box in the top-left corner (for example "ExchangeRate") → press `Enter`. After that a formula can say `=B2*ExchangeRate` instead of `=B2*$A$2`, which is much easier to read.

:::tip[💡 Quick tip]
If you're not sure how many `$` signs to add, just put one in front of the column letter or row number you want to fix. Remember one sentence: "the dollar sign locks whatever comes after it."
:::

:::warning[⚠️ Common mistake]
If you forget the `$` and copy the formula down, you'll find every row picks up the wrong cell (for example, they all grab the last row). If the whole column shows the same result, check your references first.
:::

:::example[📝 Example 1: Fix the exchange rate in place]
**Task**: A2 is the US dollar exchange rate, 31.5. Column B holds amounts in US dollars, and column C should convert them to Taiwan dollars. How do you write the formula in C2 so that it is still correct when copied down?

**Steps**:

1. Multiply: `=B2*A2`.
2. When copied down, A2 would become A3, A4 (wrong), so it has to be fixed as `$A$2`.
3. The formula: `=B2*$A$2`.

**Answer**: `=B2*$A$2`.
:::

:::example[📝 Example 2: Give a range a name]
**Task**: You want to name the range B2:B20 "Scores". How do you do it?

**Steps**:

1. Select B2:B20.
2. Click the Name Box in the top-left corner.
3. Type "Scores" and press `Enter`.
4. After that you can use `=AVERAGE(Scores)` to calculate the average.

**Answer**: Select the range and type the name in the Name Box.
:::

:::quiz[🧠 Quiz 5-1]
**1. What is the `$A$2` style of writing called?**
- [x] Absolute reference
- [ ] Relative reference
- [ ] Range

> Explanation: Fixing both the column and the row with `$` is called an absolute reference.

**2. If you copy `=B2*$A$2` down to the next row, what does the formula become?**
- [x] `=B3*$A$2`
- [ ] `=B3*$A$3`
- [ ] `=B2*$A$2`

> Explanation: The row number shifts, but the parts locked by `$` do not move, so it becomes `=B3*$A$2`.

**3. What is the benefit of a "named range"?**
- [x] Using a name instead of a range makes formulas easier to understand
- [ ] It can delete data automatically
- [ ] It makes the file smaller

> Explanation: A named range lets a formula use a name instead of an address, which makes it easier to read.

:::

## 5-2 Getting started with VLOOKUP

`VLOOKUP` is the "look it up in a book" function: take a value, look for it in the first column of another table, and when it is found, return the column you specify in the same row.

```
=VLOOKUP(value to find, range of the lookup table, column number to return, 0)
```

- 2nd argument: the range of the lookup table (the value you are looking for must be in the **first column** of the range).
- 3rd argument: which column it is, counting from the first column of the range.
- 4th argument: `0` (or `FALSE`) means **exact match**; always write 0.

**Example**: there is a "PriceList" worksheet (column A code, column B product name, column C price).

```
=VLOOKUP(A2, PriceList!$A$2:$C$100, 3, 0)
```

It means: take the code in A2, look in column A of PriceList, and when it is found, return the 3rd column of the same row (the price).

To refer to another worksheet, put "worksheet name!" in front of the range, for example `PriceList!A2:C100`.

:::tip[💡 Quick tip]
When writing VLOOKUP, use the mouse to select the range in the lookup table with "absolute references" (`$A$2:$C$100`), so the range doesn't drift when you copy down.
:::

:::warning[⚠️ Common mistake]
The value you are looking for must be in the first column of the lookup range. If the code is in column B of PriceList, VLOOKUP won't find it.
:::

:::example[📝 Example 1: Look up a product price]
**Task**: A2 is a product code. The PriceList is in A2:C100 (A code, B product name, C price). To look up the price, how do you write the formula?

**Steps**:

1. The value to find: `A2`.
2. The lookup range: `$A$2:$C$100`.
3. The price is the 3rd column counting from the left.
4. Exact match: `0`.
5. The formula: `=VLOOKUP(A2, $A$2:$C$100, 3, 0)`.

**Answer**: `=VLOOKUP(A2, $A$2:$C$100, 3, 0)`.
:::

:::example[📝 Example 2: Which column number?]
**Task**: Using the same PriceList, to look up the "product name" (column B), what should you put as the 3rd argument of VLOOKUP?

**Steps**:

1. The range starts at column A: A is the 1st column.
2. B is the 2nd column.
3. So you put 2.

**Answer**: 2.
:::

:::quiz[🧠 Quiz 5-2]
**1. In `=VLOOKUP(A2, PriceList, 3, 0)`, what does the final `0` mean?**
- [x] Exact match
- [ ] Approximate match
- [ ] Return 0

> Explanation: The 4th argument, `0`, means exact match.

**2. In which column of the lookup table does VLOOKUP look for "the value to find"?**
- [x] The first column of the range
- [ ] The last column of the range
- [ ] Any column will do

> Explanation: VLOOKUP always searches the first column of the range.

**3. In `=VLOOKUP(A2, $A$2:$C$100, 3, 0)`, what does `3` mean?**
- [x] Return the 3rd column in the range
- [ ] Look for 3 entries
- [ ] The third row

> Explanation: `3` means return the 3rd column of the range.

:::

## 5-3 XLOOKUP and INDEX/MATCH

`VLOOKUP` is handy, but it can only look "from left to right". The newer generation of functions is more flexible.

**XLOOKUP** (available in Excel 365 and Google Sheets):

```
=XLOOKUP(value to find, range to search, range to return)
```

For example:

```
=XLOOKUP(A2, $A$2:$A$100, $C$2:$C$100)
```

It means: look for the value in A2 in column A, and when it is found, return the contents of column C in the same row. It can look to the left, and you only have to select the range to return, so it's more intuitive to write than VLOOKUP.

**INDEX plus MATCH** (the classic pairing; both programs support it):

```
=INDEX(range to return, MATCH(value to find, range to search, 0))
```

`MATCH` finds "which position it is in", and `INDEX` then pulls out the value at that position. The formula is longer, but it isn't limited by direction either.

| Function | When it suits | Easy? |
| --- | --- | --- |
| `VLOOKUP` | When the lookup column is on the left | Medium |
| `XLOOKUP` | Newer versions; looking to the left | Easy |
| `INDEX` + `MATCH` | Older files; learning how it works | Harder |

:::tip[💡 Quick tip]
Not sure which to use? Learn the basic idea with VLOOKUP first; when you switch to XLOOKUP you just swap in three ranges.
:::

:::warning[⚠️ Common mistake]
With XLOOKUP, the range you search and the range you return must be "the same length". If the two lengths differ, you get an error.
:::

:::example[📝 Example 1: Look up a product name with XLOOKUP]
**Task**: A2 is a code. Column A is the code, column B is the product name. How do you write XLOOKUP to look up the product name?

**Steps**:

1. The value to find: `A2`.
2. The range to search: `$A$2:$A$100`.
3. The range to return: `$B$2:$B$100`.
4. The formula: `=XLOOKUP(A2, $A$2:$A$100, $B$2:$B$100)`.

**Answer**: `=XLOOKUP(A2, $A$2:$A$100, $B$2:$B$100)`.
:::

:::example[📝 Example 2: Change VLOOKUP to XLOOKUP]
**Task**: The original formula is `=VLOOKUP(A2, $A$2:$C$100, 3, 0)`. What is the equivalent XLOOKUP?

**Steps**:

1. The value to find is A2.
2. The range to search is $A$2:$A$100.
3. The return range was the 3rd column, which is $C$2:$C$100.
4. Write `=XLOOKUP(A2, $A$2:$A$100, $C$2:$C$100)`.

**Answer**: `=XLOOKUP(A2, $A$2:$A$100, $C$2:$C$100)`.
:::

:::quiz[🧠 Quiz 5-3]
**1. What are the three arguments of XLOOKUP, in order?**
- [x] The value to find, the range to search, the range to return
- [ ] The range, the number, the decimal places
- [ ] The title, the data, the format

> Explanation: XLOOKUP takes, in order, the value to find, the range to search and the range to return.

**2. Which of these lookup methods can look to the left?**
- [x] XLOOKUP
- [ ] VLOOKUP
- [ ] SUMIF

> Explanation: VLOOKUP can only look to the right; XLOOKUP is not limited by direction.

**3. When INDEX is paired with MATCH, what does MATCH do?**
- [x] Finds which position it is in
- [ ] Adds up the data
- [ ] Sorts the table

> Explanation: MATCH finds the position of a value in a range, and INDEX then returns the value at that position.

:::

## 5-4 When a lookup fails: common errors

The error you hit most often with lookups is `#N/A` (not found). Common causes:

| Cause | Example | How to fix |
| --- | --- | --- |
| Extra spaces | "A 01" vs "A01" | Use `TRIM` to clear the spaces |
| Number/text mismatch | `001` stored as the number 1 | Make the format consistent (text, or set both to text) |
| A difference in upper/lower case | `abc` vs `ABC` | Use `UPPER` to make them all uppercase |
| Really doesn't exist | This code isn't in the lookup table | Check whether the data is correct |
| Duplicates in the lookup table | The same code appears on two rows | Only the first match found is returned |

**Wrap it in IFERROR**: to show a friendlier message when it is not found:

```
=IFERROR(VLOOKUP(A2, $A$2:$C$100, 3, 0), "Not found")
```

When it isn't found, it shows "Not found" instead of `#N/A`.

:::tip[💡 Quick tip]
When you hit `#N/A`, first press `Ctrl+F` to find that value, and compare whether the two sides are "the same on the surface but actually different" (an extra space, a number turned into text).
:::

:::warning[⚠️ Common mistake]
Don't change the data in the lookup table just to match the formula; find out why they don't agree and make the data consistent — that's the right approach.
:::

:::example[📝 Example 1: The cause of #N/A]
**Task**: Mei used VLOOKUP to look up the code "A001". The lookup table clearly has "A001", yet it shows `#N/A`. What could the reason be?

**Steps**:

1. The lookup table might actually say "A001 " with an extra space.
2. Or one side is text and the other is a number.
3. Use `TRIM` to clean it up, or check the format on both sides.

**Answer**: One side has invisible spaces or a different format; clean them up and they will match.
:::

:::example[📝 Example 2: A friendly error message]
**Task**: You want it to show "Not on file" when it can't be found. The original formula is `=VLOOKUP(A2, $A$2:$C$100, 3, 0)`. How do you change it?

**Steps**:

1. Use `IFERROR(original formula, fallback text)`.
2. Write `=IFERROR(VLOOKUP(A2, $A$2:$C$100, 3, 0), "Not on file")`.

**Answer**: `=IFERROR(VLOOKUP(A2, $A$2:$C$100, 3, 0), "Not on file")`.
:::

:::quiz[🧠 Quiz 5-4]
**1. What does it usually mean when VLOOKUP shows `#N/A`?**
- [x] The value can't be found in the lookup table
- [ ] The column is too narrow
- [ ] Division by 0

> Explanation: `#N/A` means the value cannot be found in the lookup table.

**2. To make it show "Not on file" when it can't be found, which function do you wrap it in?**
- [x] `IFERROR`
- [ ] `SUM`
- [ ] `COUNT`

> Explanation: `IFERROR` lets you show replacement text when the formula gives an error.

**3. Which of these could be the cause of `#N/A`?**
- [x] There is an extra space in the data on one side
- [ ] The font is too small
- [ ] Too many worksheets are open

> Explanation: Extra spaces and inconsistent formats (text versus numbers) are both common causes.

:::

:::try[🧪 Try it]
Open a new spreadsheet and make two worksheets: one called "PriceList" (code, product name, price) and another called "Orders" (code, quantity). In the Orders worksheet, use `VLOOKUP` to bring in the product name and price automatically, then work out the subtotal.
:::

:::challenge[🔥 Challenge]
Use VLOOKUP to build a "score lookup sheet": type a seat number and it shows the name and score automatically. Then think: if a seat number can't be found, how do you keep the ugly `#N/A` from showing on the screen?
:::

:::key[🔑 Key terms]
**Absolute reference**: an address whose column or row is fixed with `$`, for example `$A$2`. **Named range**: a name given to a range of cells; formulas can use the name instead of the address. **VLOOKUP**: a function that looks for a value in the first column of a lookup table and returns the specified column in the same row. **XLOOKUP**: a newer lookup function that can return a specified range. **INDEX**: takes a value out of a range by its position. **MATCH**: finds the position of a value in a range. **IFERROR**: shows an alternative result when a formula gives an error. **#N/A**: an error message meaning the data can't be found.
:::

:::exam[🏆 Chapter 5 exam]
**1. Which of these is written as an absolute reference?**
- [x] `$A$2`
- [ ] `A2`
- [ ] `A$2$`

> Explanation: In `$A$2`, both the column and the row are fixed with `$`.

**2. If you copy `=B2*$A$2` down to the next row, what does it become?**
- [x] `=B3*$A$2`
- [ ] `=B3*$A$3`
- [ ] `=B2*$A$2`

> Explanation: The row number becomes 3 while `$A$2` stays the same, so it becomes `=B3*$A$2`.

**3. In which column of the lookup table does VLOOKUP search?**
- [x] The first column of the range
- [ ] The last column of the range
- [ ] Any column

> Explanation: VLOOKUP searches only the first column of the range.

**4. What does the `3` in `=VLOOKUP(A2, $A$2:$C$100, 3, 0)` mean?**
- [x] Return the 3rd column in the range
- [ ] Look for 3 entries
- [ ] Start from the 3rd row

> Explanation: Return the 3rd column in the range.

**5. What does the final `0` in `=VLOOKUP(...)` mean?**
- [x] Exact match
- [ ] Approximate match
- [ ] Return 0

> Explanation: 0 means exact match.

**6. What are the three arguments of XLOOKUP, in order?**
- [x] The value to find, the range to search, the range to return
- [ ] The range, the condition, the result
- [ ] The value, the number, the format

> Explanation: The value to find, the range to search and the range to return.

**7. Which function can look up data to the left?**
- [x] XLOOKUP
- [ ] VLOOKUP
- [ ] COUNTIF

> Explanation: XLOOKUP can look to the left.

**8. VLOOKUP shows `#N/A`. Which of these is the most likely cause?**
- [x] The data has extra spaces or inconsistent formats
- [ ] The column is too narrow
- [ ] You didn't press Save

> Explanation: The data has extra spaces or inconsistent formats.

**9. To make it show "Not on file" when it can't be found, what should you do?**
- [x] Wrap the formula in `=IFERROR(..., "Not on file")`
- [ ] Delete the formula
- [ ] Switch to `SUM`

> Explanation: Wrap the formula in `IFERROR` and it will show the text you specify when there is an error.

**10. What is a "named range" used for?**
- [x] Replacing a cell range with an easy-to-read name
- [ ] Adjusting the column width automatically
- [ ] Compressing the file

> Explanation: It replaces a cell range with an easy-to-read name.

:::
