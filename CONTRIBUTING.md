# Testing Code Doctor

Edit extension/web for the shared classroom. The root HTML and VSIX are generated outputs. Use Node 20+ and Python 3.10+.

~~~sh
node --test tests/engine.test.js tests/extension.test.js
python package.py
python tests/package_test.py
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
~~~

Run the browser test again with the environment variable PAGE set to code-doctor.html. CHROME optionally points to a Chromium executable. For a manual desktop check, open the extension folder in VS Code, launch an Extension Development Host and test a selected snippet, an empty selection and a selection over 10,000 characters.

## A useful contribution

1. Start with a small synthetic failing example. Include language and expected line. Remove credentials, personal details and internal paths.
2. Add a passing counterexample to avoid teaching a false rule. Include a failing test before changing the detector.
3. Write the symptom, reason, hint, repair, prevention tip and technical caveat in English and Hindi. Have a fluent reader check the terms.
4. Keep detection local. Never evaluate pasted source. Use textContent for learner input.
5. Run the tests, rebuild both artifacts and describe any skipped checks in the pull request.

For ImpactLens also run **node --test tests/impact.test.js** and **python tests/lens_browser.py**. The latter checks both HTML versions. The Git fixture uses a disposable temporary directory. Add both positive and negative examples for new parsing rules.
