# 🩺 Code Doctor

**Understand your errors. Learn from your mistakes. Become a better developer.**

Use **Debug a snippet** to learn from errors or **ImpactLens** to review a project change offline.

Stuck on a Python error? Find the line, ask for a clue, try your own repair, then predict what the program will print. Switch between **English and हिन्दी** at any point.

[Download offline app](https://github.com/DeepakDevLabs18/code-doctor/raw/refs/heads/main/code-doctor.html) · [Download VS Code extension](https://github.com/DeepakDevLabs18/code-doctor/raw/refs/heads/main/code-doctor.vsix) · [Source ZIP](https://github.com/DeepakDevLabs18/code-doctor/archive/refs/heads/main.zip)

## New in 0.2 · ImpactLens

**What could break if you change one function?** Open **ImpactLens** in the [offline app](https://github.com/DeepakDevLabs18/code-doctor/raw/refs/heads/main/code-doctor.html). Try it on a fictional school dashboard before opening your own project.

1. Change **Proposed arguments** for **ReadAttendance** from 1 to 2.
2. Click **Services/Report.cs:2** to inspect the caller still passing one argument. No files are edited.
3. Follow the path through the API, frontend and database. Check the two suggested tests. Export a Markdown review for a teammate.

![ImpactLens preview showing one call to inspect and two candidate tests](impact.png)

**For your own code** — Choose a small project folder in a desktop browser with directory selection. Search for a function by name or path. Source stays in memory. Exported reviews include paths, identifiers, line numbers and route names. Review them before sharing.

**For Git users** — Keep a copy of [impact.cjs](impact.cjs) together with [extension/web/impact.js](extension/web/impact.js) in the downloaded repository. From the root of your own Git project, after staging a change, run with Node 20+ and Git installed.

~~~sh
node /path/to/code-doctor/impact.cjs
node /path/to/code-doctor/impact.cjs --fail-on-mismatch
~~~

The command compares HEAD with the Git index. It checks changed positional parameter counts and lists prior callers for removed or renamed functions. It ignores unstaged edits and requires an existing commit. With the flag, exit 1 means at least one possible count mismatch on a changed signature. Exit 2 means the check could not complete. Exit 0 does not prove compatibility.

### How to read the map

- Each edge is a candidate link from a call site or a literal string. Steps count links from the selected symbol. One shortest path per reachable symbol is retained. The highlighted chain is one example. Counts include test functions and file-level calls.
- Recognizes common C#, JavaScript and TypeScript function declarations, simple matching HTTP route strings and C# calls to named SQL procedures. Table references come from simple SQL statements. Test suggestions use file names and call paths. The tool does not run tests or measure coverage.
- This is a heuristic scanner. It skips nonunique names, and can miss multiline calls, type-specific dispatch, generated code, framework routing, dynamic SQL and aliases. Optional arguments, overloads, comments and strings can cause misleading results. Verify findings with your build and tests.
- Scan a focused subtree for best results. Up to 400 supported files, 300 KB each and 6 MB total. Long lines over 3,000 characters are skipped. Common dependency and build directories are filtered out. The browser shows partial coverage at the limit. The Git command stops on size overflow. The picker shows up to 350 matches and the map displays up to 100 links per direction.
- The browser app is the recommended folder experience. Webview file pickers and downloads may vary in VS Code. Use the CLI for staged changes. Git comparison and exported reports currently use English.

## Debug a snippet

![English lesson with line 2 marked in red and a hint before the solution](preview.png)

## Start in a minute

Download **code-doctor.html** and open it in your browser. If you downloaded the ZIP, extract it first. No sign-in, API key, model download or server is required.

1. Try the example already in the editor. Read the red line, then choose **Give me a hint**.
2. Edit the original code and press **Diagnose**. If stuck, choose **Reveal repair** after the hint.
3. Choose **Step through repair**. Watch the local value of a and predict the output before advancing.
4. Choose **Try a similar bug** on a supported diagnosis. Fix the new version yourself. Your practice queue prioritizes topics with more diagnoses than solved drills.

**हिन्दी में शुरू करें** — ऊपर हिन्दी बटन दबाएँ। लाल लाइन देखें, संकेत लें और खुद कोड बदलकर जाँचें। सही जवाब देखने से पहले सोचें कि प्रोग्राम क्या प्रिंट करेगा।

## One tiny example, two different bugs

~~~python
def square(a):
return a * a
print(square(5))
~~~

Line 2 starts level with the function header. Which line should run only when someone calls square?

<details>
<summary>Reveal the repair and execution order</summary>

~~~python
def square(a):
    return a * a
print(square(5))
~~~

| Step | Line | Event | Local value |
|---|---:|---|---|
| 1 | 1 | Define square | — |
| 2 | 3 | Call square(5) | a = 5 |
| 3 | 2 | Return 5 × 5 | a = 5 |
| 4 | 3 | Print 25 | — |

</details>

Try pasting **def square(a):return a * aprint(square(5))** on one line. This is valid Python syntax. Python treats aprint as a name and the function definition produces no output. Code Doctor recognizes this specific copy-and-paste mistake separately.

## Pick the amount of help

| Level | First view |
|---|---|
| Beginner | Highlight and plain-language symptom |
| Builder | Symptom plus the likely cause |
| Advanced | Cause, underlying language rule and caveats |

All levels offer hints before revealing the repair. A repair is a suggestion. It never overwrites your document.

## Debugging coverage

| Input | Examples |
|---|---|
| Python | Missing indentation or colon, joined square example, misspelled names, incomplete print calls |
| JavaScript | Comparison versus assignment, output calls, name casing, missing closing parenthesis |
| Java and C# | Simple declarations, missing semicolons, standard output calls and variable casing |
| Terminal text | Missing Python module, unavailable command, occupied port and selected compiler errors |

**Trace limits.** This is a teaching simulator with a small grammar. Try one numeric statement per line, one arithmetic operation per expression, integer results and a final print. Python also supports a single-argument function with a one-line return body called inside print. Use Java and C# statements without the enclosing class. Assignments and comparison mistakes can be diagnosed even when a branch cannot be traced.

It cannot reproduce arbitrary programs, reliably parse comments or strings, or validate every language rule. Large numbers, overflow, scoping and type conversions may behave differently. Check results with your actual compiler. “No familiar pattern” does not guarantee correctness.

**Practice limits.** Drills use generated values and names from 18 language/topic combinations. The grader compares against one reference edit, ignoring trailing whitespace at the end of the snippet. Equivalent solutions may differ. Counts reflect checks you request and drills completed, including guided completions. Example loading does not increase counts. Setup messages have guidance only.

## VS Code desktop

1. Download **code-doctor.vsix** from this repository. In Extensions, open the **…** menu and select **Install from VSIX…**.
2. Select a short snippet in Python, JavaScript, Java or C#. Right-click and choose **Code Doctor: Explain Selection**. With no selection, run the command from the Command Palette to load a sample.
3. Work in the side panel. Line numbers start at 1 within the selection. Copy any desired edits back yourself.

The extension is distributed directly here. It has not been published to the Marketplace. Version 0.2 targets VS Code 1.85+. The command has been tested with a mock editor. A real VS Code desktop installation still needs confirmation.

## Privacy and storage

The app never sends your code to a service or runs it. It stores only topic counts in local storage where available. Browser file storage and VS Code webview storage may be temporary or separate. **Clear counts** removes the local history in the current context. Remove secrets from terminal logs before pasting.

[Tests and contribution guide](CONTRIBUTING.md) · [Report a missed diagnosis](https://github.com/DeepakDevLabs18/code-doctor/issues/new) · [MIT license](LICENSE)
