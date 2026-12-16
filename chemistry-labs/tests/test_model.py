"""The chemistry and helper code is tested with Node's built-in test runner; this runs it under pytest."""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_node_unit_tests_pass():
    result = subprocess.run(['node', '--test', 'tests/model/*.test.js'], cwd=ROOT, capture_output=True,
                            text=True, encoding='utf-8')
    assert result.returncode == 0, result.stdout[-4000:] + result.stderr[-2000:]
