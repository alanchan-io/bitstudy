---
title: 'Files and Folders'
order: 5
level: 1
minutes: 20
summary: 'What files and folders are, looking at files with File Explorer (Finder), creating, renaming, moving, copying and deleting, and saving, finding files and file extensions.'
---

:::note[📌 Chapter overview]
Everything on a computer is kept in “files” and “folders”. In this chapter you will learn to read where a file is, to manage files with “File Explorer” (Finder on macOS), and to save, rename, delete and get back files.
:::

## 5-1 What are files and folders

A **file** is a piece of data: an article, a photo and a song are each a file.
A **folder** is the “box” that holds files, and you can put more folders inside it.

It is like tidying a drawer: **a folder is a drawer, and a file is a document inside the drawer.**

Every file has a name, and at the end of the name there is usually a **file extension** (the letters after the last dot) that tells you what type of file it is:

| Extension | File type | Example |
| --- | --- | --- |
| `.docx` | Word document | Report.docx |
| `.xlsx` | Spreadsheet | Budget.xlsx |
| `.pdf` | Portable document | Certificate.pdf |
| `.jpg`, `.png` | Picture | Trip.jpg |
| `.mp3`, `.mp4` | Music, video | Speech.mp4 |
| `.txt` | Plain text | Notes.txt |
| `.exe` | Windows program | Setup.exe |

The **location of a file (its path)** is like an address. For example:

```text
C:\Users\Ming\Documents\Report.docx
```

This means: `C:` drive → `Users` → `Ming` → `Documents` → the file `Report.docx`.

:::tip[💡 Tip]
When you rename a file, **don't change the extension**. For example, changing `Report.docx` to `Report-final.docx` is fine, but if you change it to `Report.txt`, the computer will no longer open it with Word.
:::

:::warning[⚠️ Common mistake]
Don't delete files in system folders such as `C:\Windows` or `Program Files` — the computer needs them, and deleting them may stop the computer from starting up.
:::

:::example[📝 Example 1: Reading a path]
**Task**: What does the path `C:\Users\Ming\Desktop\Photos\Trip.jpg` tell us?

**Steps**:

1. Read from left to right: `C:` drive → `Users` → `Ming` → `Desktop` (the desktop).
2. On the desktop there is a folder called “Photos”.
3. Inside “Photos” there is a file called “Trip.jpg”.

**Answer**: It is the picture file “Trip.jpg” inside the “Photos” folder on the desktop.
:::

:::example[📝 Example 2: Telling a file from a folder]
**Task**: Of these two names, `Homework.docx` and `Schoolwork`, which one is a file and which one is a folder?

**Steps**:

1. `Homework.docx` has the extension `.docx` → it is a file.
2. `Schoolwork` has no extension, so it is usually a folder.

**Answer**: `Homework.docx` is a file; `Schoolwork` is a folder.
:::

:::quiz[🧠 Quiz 5-1]
**1. What is a folder for?**
- [x] A place to keep files
- [ ] A tool for typing
- [ ] A program for going online

**2. What type of file is `.jpg`?**
- [x] A picture
- [ ] Text
- [ ] A program

**3. The file path `C:\Users\Ming\Desktop\a.txt` says the file is where?**
- [x] On the desktop
- [ ] In the Downloads folder
- [ ] In the Recycle Bin
:::

## 5-2 Looking at files with File Explorer (Finder)

Windows's **File Explorer** is the place where you look at files. To open it: click the yellow folder icon on the taskbar, or press **Windows key + E**. On macOS it is the smiling-face icon on the Dock, called **Finder**.

The File Explorer window is divided into a few areas:

| Area | Where it is | What it shows |
| --- | --- | --- |
| **Navigation pane** | On the left | Common places: Desktop, Downloads, Documents, Pictures |
| **Address bar** | At the top | Where you are now (the path) |
| **File list** | In the middle | The files in the folder; click a heading to sort |
| **Search box** | Top right | Search for files in this folder |

The places you will visit most often:

- **Desktop**: the desktop you see on the screen.
- **Downloads**: files downloaded from the internet are put here by default.
- **Documents**: work or school documents.
- **Pictures**: photos and pictures.
- **This PC**: the `C:` drive, the `D:` drive and USB flash drives.

:::tip[💡 Tip]
Press **Windows key + E** to open File Explorer at any time. Hold `Ctrl` and click “Downloads” on the left to open it in a “new window”, without covering what you are looking at now. To go up one level, press `Alt` + `↑`.
:::

:::warning[⚠️ Common mistake]
When you see many English-named folders inside `C:\`, don't delete them at random. You only need to use your own folders such as “Documents”, “Desktop” and “Downloads”.
:::

:::example[📝 Example 1: Finding a downloaded file]
**Task**: You downloaded a PDF from the internet. Where do you look for it?

**Steps**:

1. Open File Explorer (Windows key + E).
2. Click “Downloads” on the left.
3. The file list is sorted by time, so the newest files are usually at the top (or at the bottom).

**Answer**: In the “Downloads” folder in File Explorer.
:::

:::example[📝 Example 2: Going back up one folder]
**Task**: You have gone into “Documents” → “Homework” → “Week 1”, and you want to go back to “Homework”. What can you do?

**Steps**:

1. Press the “←” Back button at the top left.
2. Or click “Homework” in the address bar.
3. Or press `Alt` + `↑`.

**Answer**: Press the “Back” button, or click “Homework” in the address bar.
:::

:::quiz[🧠 Quiz 5-2]
**1. What is the Windows shortcut to open File Explorer?**
- [x] Windows key + E
- [ ] Ctrl + E
- [ ] Alt + F4

**2. Where are files downloaded from the internet put by default?**
- [x] In the Downloads folder
- [ ] On the desktop
- [ ] In the Recycle Bin

**3. What is in the “Navigation pane” on the left of File Explorer?**
- [x] Common places such as Desktop, Downloads, Documents and Pictures
- [ ] Only the manual
- [ ] A calculator
:::

## 5-3 Creating, renaming, moving, copying and deleting

In File Explorer, **right-click** a file or folder and a menu appears showing what you can do:

| What you want to do | How to do it |
| --- | --- |
| **Create a new folder** | Right-click in an empty space → “New” → “Folder”, type a name and press Enter |
| **Rename** | Right-click → “Rename” (or press `F2`), type the name and press Enter |
| **Copy** | Select → `Ctrl` + `C` → go to the destination → `Ctrl` + `V` |
| **Move** | Select → `Ctrl` + `X` → go to the destination → `Ctrl` + `V` |
| **Drag to move** | Hold the left button, drag the file to another folder and let go |
| **Delete** | Right-click → “Delete” (or select it and press `Delete`) |
| **Delete permanently** | `Shift` + `Delete` (it does not go to the Recycle Bin — be careful) |

**Where do deleted files go?** They first go to the **Recycle Bin** (called the **Trash** on macOS). If you delete something by mistake, open the Recycle Bin → right-click the file → “Restore”. When you are sure you don't need it, press “Empty Recycle Bin” — once it is emptied, the file cannot be brought back.

:::tip[💡 Tip]
To select several files at once: hold `Ctrl` and click each one (for files that are not next to each other), or hold `Shift` and click the first and the last (for a continuous run). Once they are selected, copy or delete them together.
:::

:::warning[⚠️ Common mistake]
If you delete something and want it back, the first thing to do is **look in the Recycle Bin right away**. If the Recycle Bin has already been emptied, or the file was deleted with `Shift` + `Delete`, there is no way to get it back from the Recycle Bin.
:::

:::example[📝 Example 1: Creating a “Homework” folder on the desktop]
**Task**: Create a folder called “Homework” on the desktop.

**Steps**:

1. Right-click an empty spot on the desktop.
2. Choose “New” → “Folder”.
3. Type “Homework” and press Enter.

**Answer**: Right-click an empty spot on the desktop → New → Folder → type the name.
:::

:::example[📝 Example 2: Moving a file to another folder]
**Task**: Move `Report.pdf` from “Downloads” to the “Homework” folder on the desktop.

**Steps**:

1. Open “Downloads” and find `Report.pdf`.
2. Right-click → “Cut” (Ctrl + X).
3. Go to the “Homework” folder on the desktop, right-click → “Paste” (Ctrl + V).

**Answer**: Cut → Paste; you can also drag it there directly.
:::

:::quiz[🧠 Quiz 5-3]
**1. Which key can you press to rename a file?**
- [x] F2
- [ ] F5
- [ ] Esc

**2. Where does a deleted file go first?**
- [x] The Recycle Bin
- [ ] The desktop
- [ ] Documents

**3. If you delete a file by mistake and want it back, where do you look?**
- [x] The Recycle Bin
- [ ] The Downloads folder
- [ ] The desktop
:::

## 5-4 Saving, finding files and file extensions

**Save**: after you have typed in a document program, press `Ctrl` + `S` (`⌘` + `S` on macOS) and it is saved. The first time you save, the program asks you “Where do you want to save it? What do you want to call it?”:

1. Choose a folder (for example “Documents”).
2. Type a file name (for example “Essay”).
3. Press “Save”.

If you want to save a new copy in another place or under another name, choose “**Save As**”.

**Finding a file**:

- Windows: type a few letters of the file name (for example “Homework”) into the search box on the taskbar, or the search box at the top right of File Explorer.
- macOS: press `⌘` + Space to open Spotlight, then type a keyword.
- You can also sort by “Date modified”; the files you changed most recently come first.

**A few rules for file names**:

- A file name can use letters, Chinese characters, numbers, spaces and the hyphen `-`.
- Do not use these symbols: `\`, `/`, `:`, `*`, `?`, `"`, `<`, `>`, `|` (they have special purposes in Windows).
- The extension is added by the program automatically; **don't change it yourself**.

:::tip[💡 Tip]
Can't find a file you saved a moment ago? Open the program's “File” menu → the list of recently used files. It usually lists the documents you opened recently, and one click opens them.
:::

:::warning[⚠️ Common mistake]
Changing the extension from `.docx` to `.txt` does not “convert” the document — it only changes the name, and the file may no longer open. To change the format, use “Save As” and choose the format.
:::

:::example[📝 Example 1: Saving for the first time]
**Task**: You have written an essay and want to save it in the “Homework” folder on the desktop, with the name “My Summer Vacation”. What should you do?

**Steps**:

1. Press `Ctrl` + `S`.
2. In the save window, click “Desktop” → “Homework” on the left.
3. Type “My Summer Vacation” in the “File name” box.
4. Press “Save”.

**Answer**: Ctrl + S → choose Desktop / Homework → type the file name → Save.
:::

:::example[📝 Example 2: Finding a file you forgot where you put]
**Task**: You have forgotten where you saved a file called “Study Plan”. How do you find it?

**Steps**:

1. Press the `Windows` key and type “Study Plan” in the search box.
2. Windows searches the files on the computer.
3. Click the result to open it, or right-click → “Open file location”.

**Answer**: Type the file name into the search box in the Start menu.
:::

:::try[🧪 Try it]
Create a folder called “Practice” on the desktop, and inside it create two folders, “Photos” and “Documents”. Copy any picture from “Downloads” into “Photos”, then rename “Documents” to “Report”.
:::

:::challenge[🔥 Challenge]
Deliberately delete a file you don't need, then go to the Recycle Bin and restore it, and finally empty the Recycle Bin. Ask a family member to check whether your steps were correct.
:::

:::key[🔑 Key terms]
**File**: a piece of data (a document, a picture, music). **Folder**: the box that holds files. **File extension**: the `.docx`, `.jpg` and so on at the end of a file name, showing the type of file. **Path**: the location of a file, for example `C:\Users\...`. **File Explorer**: the Windows program for managing files. **Finder**: the macOS program for managing files. **Recycle Bin / Trash**: where deleted files wait for a while. **Save**: store the data (Ctrl + S). **Save As**: save a copy under a new name or in a new place. **Shortcut**: a shortcut icon that points to a file or a program.
:::

:::quiz[🧠 Quiz 5-4]
**1. What is the shortcut for saving?**
- [x] Ctrl + S
- [ ] Ctrl + V
- [ ] Ctrl + P

**2. How is “Save As” different from “Save”?**
- [x] Save As lets you choose a new name or place
- [ ] They are exactly the same
- [ ] Save As prints the document

**3. Which file name might cause a problem in Windows?**
- [x] `Final/Report.docx`
- [ ] `Final Report.docx`
- [ ] `Final-Report.docx`
:::

:::exam[🏆 Chapter 5 test]
**1. What is a folder?**
- [x] A place to keep files
- [ ] A kind of picture
- [ ] A website address

**2. What kind of file is `.xlsx`?**
- [x] A spreadsheet
- [ ] A picture
- [ ] Music

**3. What is the Windows shortcut to open File Explorer?**
- [x] Windows key + E
- [ ] Ctrl + E
- [ ] Alt + Tab

**4. Where are files downloaded from the internet usually found?**
- [x] In the Downloads folder
- [ ] In the Recycle Bin
- [ ] On the desktop

**5. To rename a file, which key can you press?**
- [x] F2
- [ ] F5
- [ ] Esc

**6. After you delete a file, where does it go first?**
- [x] The Recycle Bin
- [ ] The desktop
- [ ] Documents

**7. To copy a file, which keys do you press?**
- [x] Ctrl + C
- [ ] Ctrl + X
- [ ] Ctrl + Z

**8. What is the shortcut for saving?**
- [x] Ctrl + S
- [ ] Ctrl + V
- [ ] Ctrl + A

**9. What is a file extension for?**
- [x] It shows the type of file
- [ ] It shows the size of the file
- [ ] It shows the colour of the file

**10. What happens if you accidentally change the extension from .docx to .txt?**
- [x] The file may not open in its original program
- [ ] The document automatically turns into plain text
- [ ] The file gets bigger
:::
