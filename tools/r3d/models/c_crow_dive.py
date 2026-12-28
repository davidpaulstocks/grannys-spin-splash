"""The Baron's crow, screeching."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crow import *  # noqa: E402,F403

m, _ = crow('crow_dive', 6)
finish(m)
