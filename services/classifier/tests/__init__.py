"""Test package bootstrap ensuring imports work from both repo root and service root."""

from __future__ import annotations

from pathlib import Path
import sys

_SERVICE_ROOT = str(Path(__file__).resolve().parents[1])
if _SERVICE_ROOT not in sys.path:
    sys.path.insert(0, _SERVICE_ROOT)
