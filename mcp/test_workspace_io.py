"""Deterministic checks for races that are hard to schedule through an MCP client."""
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import workspace_io as io


class WorkspaceFiles(unittest.TestCase):
    def test_directory_operation_keeps_original_directory(self):
        with tempfile.TemporaryDirectory() as temp:
            parent = Path(temp).resolve()
            folder = parent / "project"
            folder.mkdir()
            with io.directory(parent if io.WINDOWS else None, str(folder)) as pinned:
                moved = parent / "moved"
                if io.WINDOWS:
                    with self.assertRaises(PermissionError):
                        folder.rename(moved)
                else:
                    folder.rename(moved)
                    folder.mkdir()
                io.publish(pinned, "note.md", b"hello")
                self.assertEqual((folder if io.WINDOWS else moved).joinpath("note.md").read_bytes(), b"hello")
                if not io.WINDOWS:
                    self.assertFalse((folder / "note.md").exists())

    def test_editor_save_between_first_read_and_publication(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp).resolve()
            note = root / "draft.md"
            note.write_bytes(b"first")
            with io.directory(root if io.WINDOWS else None, str(root)) as parent:
                previous = io.snapshot(parent, note.name)
                note.write_bytes(b"writer revision")
                with self.assertRaisesRegex(ValueError, "changed"):
                    io.publish(parent, note.name, b"stale revision", previous)
                self.assertEqual(note.read_bytes(), b"writer revision")
                self.assertEqual(list(root.iterdir()), [note])

    def test_save_into_vacated_name_preserves_both_versions(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp).resolve()
            note = root / "draft.md"
            note.write_bytes(b"first")
            original_link = io.link
            def competing_save(parent, source, target):
                if source.startswith(".ew-new-"):
                    note.write_bytes(b"new editor save")
                return original_link(parent, source, target)
            with io.directory(root if io.WINDOWS else None, str(root)) as parent:
                with patch.object(io, "link", competing_save):
                    with self.assertRaisesRegex(ValueError, "Prior file retained"):
                        io.publish(parent, note.name, b"stale", io.snapshot(parent, note.name))
            self.assertEqual(note.read_bytes(), b"new editor save")
            self.assertEqual(next(root.glob(".ew-before-*-draft.md")).read_bytes(), b"first")


if __name__ == "__main__":
    unittest.main()
