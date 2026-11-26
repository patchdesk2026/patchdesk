# `greet`

[Click #3921](https://github.com/pallets/click/pull/3921)

Recorded on Linux x86_64 with Python 3.11.18.

Exit code, stdout, and stderr matched for this command.

## Before merge

Commit [`e38188e`](https://github.com/pallets/click/commit/e38188e9e205005d5af5f9e59df51904c984586a)

Exit code 2

### stdout

(empty)

### stderr

```text
Usage: greet [OPTIONS] NAME
Try 'greet --help' for help.

Error: Missing argument 'NAME'.
```

## After merge

Commit [`08b803c`](https://github.com/pallets/click/commit/08b803cf32ceb2ae6a772c62d5da42757a897d44)

Exit code 2

### stdout

(empty)

### stderr

```text
Usage: greet [OPTIONS] NAME
Try 'greet --help' for help.

Error: Missing argument 'NAME'.
```
