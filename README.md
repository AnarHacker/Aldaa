# Aldaa · Code errors in Mongolian

[Check a complete source file](https://anarhacker.github.io/Aldaa/studio/) or [open the offline lessons](https://anarhacker.github.io/Aldaa/).

## Studio

Choose Java, C, C++, JavaScript or SQLite. Paste one file or open it from disk, then press Ctrl+Enter. Click a diagnostic to select its line. Correct the code and check again.

The editor loads a browser compiler on demand. The C and C++ download is about 27 MB. Source stays in a browser worker. Java uses WebAssembly javac with a limited standard library. Clang checks C17 and C++17 for a WebAssembly target. TypeScript checkJs analyzes browser JavaScript. These checks do not run your program. SQLite prepares queries and runs schema changes and writes against a temporary database. Include the schema in the script. SQL stops at the first failure and locations are estimates.

Use a current desktop browser with WasmGC support. The limit is one file of 100,000 characters. External project dependencies, linking and runtime correctness are outside the checker. Common errors have bilingual guidance. Other messages appear as the tool reports them. The online editor requires a connection for compiler assets. The original lesson file below can still be used offline.

An automated Edge walkthrough checked an erroneous program and a corrected version in each language, including selecting the reported line. OpenAI Codex generated the Studio integration, interface, tests, text and guidance. [Tools and notices](studio/credits.txt).

## One missing letter, five ways to get stuck

A student writes `score` on one line and `scor` on the next. Java says `cannot find symbol`. C and C++ may say `use of undeclared identifier`. JavaScript says the name is not defined. In SQL, a similar typo might be a missing column.

The words change. The useful question stays much the same. **Where was this name defined, and does it match exactly?**

## How Aldaa teaches that question

For a quick check, select Java and paste both lines below.

```java
int score = 8;
System.out.println(scor);
```

Aldaa suggests `scor → score` and shows the changed line. Short Java, C, C++ and JavaScript snippets can be checked for simple variable spelling differences. This heuristic uses common declarations and nearby spellings. It can miss mistakes or suggest unrelated names because it does not parse scopes or run the program. For SQL, paste the SQLite error message.

Aldaa means “mistake” in Mongolian. Pick a tool, paste an English error or try a built-in example. Read a short explanation in Mongolian alongside the English terminology. Open a hint if needed.

Then switch to a different example. In the Java exercise, the variable is now `total`, and the bug is a capital T. Choose a replacement line, get bilingual feedback and try again. The aim is to make the next error easier to understand without a translator.

## Built for offline use

One HTML file contains the interface, matching rules and exercises. No account, API key or network connection is needed. The app treats pasted text as data. It never executes or uploads it. Practice progress stays in memory until reload.

The five modes cover selected English diagnostics from Java (javac), C and C++ (Clang), SQL (SQLite) and JavaScript (V8). The C and C++ lessons share four common patterns. When no rule matches, the app says so.

## Evidence and limitations

Checks against javac, Clang, SQLite and Node.js verified 22 sample errors and 66 practice choices across the five modes. Automated offline browser checks exercised all five modes at 360 and 1280 pixels wide. They covered example selection, practice answers, progress, retry, reset, a keyboard-opened hint, larger text and an unknown error. These are software checks. They do not measure student learning.

The next test is to ask Mongolian-speaking beginners to debug a fresh example, explain the English clue in their own words and tell me which Mongolian phrases felt unclear. Translation quality and screen-reader usability still need human review.

## Tools and disclosure

HTML, CSS and JavaScript. OpenAI Codex generated the prototype, draft explanations, practice material, tests and project text. The demo uses recorded interface states and synthetic narration. No AI service runs inside Aldaa.

