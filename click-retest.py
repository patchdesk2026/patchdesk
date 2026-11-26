"""Compare a small CLI against two Click source trees. Requires Python 3.11."""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

# The child process uses only its specified Click tree and the standard library.
CLI = """
import sys
from pathlib import Path

source = Path(sys.argv.pop(1)).resolve()
sys.path.insert(0, str(source))
import click

assert Path(click.__file__).resolve().parent == source / 'click'

@click.command()
@click.argument('name')
def greet(name):
    click.echo(f'hello, {name}')

greet.main(args=sys.argv[1:], prog_name='greet')
"""


def exercise(source: Path) -> dict:
    probes = {}
    for key, args in [('valid', ['Ada']), ('missing_argument', [])]:
        result = subprocess.run(
            [sys.executable, '-I', '-B', '-S', '-c', CLI, str(source), *args],
            capture_output=True,
            text=True,
            timeout=10,
        )
        probes[key] = {
            'exit_code': result.returncode,
            'stdout': result.stdout,
            'stderr': result.stderr,
        }
    return probes


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('parent_src', type=Path, help='Parent commit src directory')
    parser.add_argument('merged_src', type=Path, help='Merged commit src directory')
    args = parser.parse_args()
    observed = {'python': sys.version.split()[0],
                'parent': exercise(args.parent_src), 'merged': exercise(args.merged_src)}
    print(json.dumps(observed, indent=2))
    expected = observed['parent']
    success = expected['valid'] == {'exit_code': 0, 'stdout': 'hello, Ada\n', 'stderr': ''}
    error = expected['missing_argument']
    missing = error['exit_code'] == 2 and not error['stdout'] and 'Missing argument' in error['stderr']
    raise SystemExit(0 if success and missing and expected == observed['merged'] else 1)
