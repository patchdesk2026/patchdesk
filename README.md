# Patchdesk

Patchdesk helps developers check what a dependency update changes before they ship it. This prototype puts the output and exit codes from two revisions side by side. Open `index.html` in a browser and switch between the two inputs to inspect the recorded results.

Use **Download Markdown** to save the selected comparison for a pull request or release note. Each report includes the two commit links, exit codes, stdout, and stderr. You can also read the reports on GitHub for [`greet Ada`](reports/click-greet-ada.md) and [`greet`](reports/click-greet.md).

## Compare a saved run

Open `index.html` and choose **Import run results**. Start with [results.json](results.json), or import output from your own CLI test. Patchdesk highlights which fields changed and can save the selected scenario as Markdown. Imported files stay in the browser.

Use `parent` for the earlier run and `merged` for the later run. Both objects must have the same scenario names. Each scenario needs an integer `exit_code` and strings for `stdout` and `stderr`. Use an empty string for an empty stream. The maximum file size is 1 MiB.

## Click #3921

We ran a small `greet` command against the first parent and the merge commit for [Click #3921](https://github.com/pallets/click/pull/3921). On Python 3.11.18, both revisions returned exit code 0 with a name and exit code 2 without one. Standard output and standard error also matched for these two inputs. The [recorded output](results.json) includes both streams for each run.

## Reproduce the comparison

Check out the [first parent](https://github.com/pallets/click/commit/e38188e9e205005d5af5f9e59df51904c984586a) and [merge commit](https://github.com/pallets/click/commit/08b803cf32ceb2ae6a772c62d5da42757a897d44) in separate directories. From this repository, pass each checkout's `src` directory to the script.

```sh
python3.11 click-retest.py /path/to/parent/src /path/to/merge/src
```

Each run starts a fresh Python process and imports Click from the specified checkout.
