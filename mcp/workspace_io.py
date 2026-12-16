"""Filesystem operations for the explicitly granted local MCP workspace (Python 3.10+)."""
import contextlib
import hashlib
import json
import os
import re
import stat
import sys
import uuid
from pathlib import Path

LIMIT = 100_000
WINDOWS = os.name == "nt"


if WINDOWS:
    import ctypes
    import msvcrt
    from ctypes import wintypes

    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    open_handle = kernel.CreateFileW
    open_handle.argtypes = (wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD,
                            wintypes.LPVOID, wintypes.DWORD, wintypes.DWORD, wintypes.HANDLE)
    open_handle.restype = wintypes.HANDLE
    close = kernel.CloseHandle
    close.argtypes = (wintypes.HANDLE,)
    info = kernel.GetFileInformationByHandleEx
    info.argtypes = (wintypes.HANDLE, ctypes.c_int, wintypes.LPVOID, wintypes.DWORD)

    def win_handle(path, directory):
        # Open the reparse point itself. Deny delete sharing to pin directories
        # while permitting normal child operations. Pin file contents during reads.
        access = 0x1 if directory else 0x80000000  # list directory / generic read
        handle = open_handle(str(path), access, 3 if directory else 1, None, 3, 0x02200000, None)
        if handle == wintypes.HANDLE(-1).value:
            raise ctypes.WinError(ctypes.get_last_error())
        try:
            attrs = (wintypes.DWORD * 2)()  # FILE_ATTRIBUTE_TAG_INFO
            if not info(handle, 9, ctypes.byref(attrs), ctypes.sizeof(attrs)):
                raise ctypes.WinError(ctypes.get_last_error())
            if attrs[0] & 0x400 or bool(attrs[0] & 0x10) != directory:
                raise ValueError("Expected an ordinary workspace directory or file.")
            return handle
        except BaseException:
            close(handle)
            raise


def validate(part):
    device = r"(CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|(?:COM|LPT)[1-9¹²³])(?:\.|$)"
    if (not part or part.startswith(".") or part.endswith((" ", ".")) or
            re.search(r'[\\<>:"|?*\x00-\x1f]', part) or re.match(device, part, re.I)
            or (WINDOWS and re.search(r"~\d+(\.|$)", part))):
        raise ValueError("Use ordinary relative names inside the granted workspace.")


def child(parent, name):
    return parent / name if WINDOWS else name


def at(parent):
    return {} if WINDOWS else {"dir_fd": parent}


@contextlib.contextmanager
def directory(parent, name):
    location = child(parent, name)
    if WINDOWS:
        handle = win_handle(location, True)
        try:
            yield location
        finally:
            close(handle)
    else:
        fd = os.open(location, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, **at(parent))
        try:
            yield fd
        finally:
            os.close(fd)


def snapshot(parent, name):
    target = child(parent, name)
    if WINDOWS:
        handle = win_handle(target, False)
        try:
            fd = msvcrt.open_osfhandle(handle, os.O_RDONLY | os.O_BINARY)
        except BaseException:
            close(handle)
            raise
    else:
        fd = os.open(target, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, **at(parent))
    with os.fdopen(fd, "rb") as stream:
        before = os.fstat(fd)
        if not stat.S_ISREG(before.st_mode) or before.st_nlink != 1:
            raise ValueError("Expected an ordinary Markdown file with one link.")
        if before.st_size > LIMIT:
            raise OverflowError("The note exceeds the file size limit.")
        data = stream.read(LIMIT + 1)
        after = os.fstat(fd)
        if len(data) > LIMIT or len(data) != before.st_size or before.st_mtime_ns != after.st_mtime_ns:
            raise ValueError("The note changed during reading. Read it again.")
        return data, before


def link(parent, source, target):
    kwargs = {} if WINDOWS else {"src_dir_fd": parent, "dst_dir_fd": parent, "follow_symlinks": False}
    os.link(child(parent, source), child(parent, target), **kwargs)


def unlink(parent, name):
    os.unlink(child(parent, name), **at(parent))


def publish(parent, name, content, previous=None):
    if len(content) > LIMIT:
        raise ValueError("The edited note exceeds the file size limit.")
    token = uuid.uuid4().hex
    stage = ".ew-new-" + token
    backup = ".ew-before-" + token + "-" + name
    mode = stat.S_IMODE(previous[1].st_mode) if previous else 0o600
    fd = os.open(child(parent, stage), os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, "O_BINARY", 0),
                 mode, **at(parent))
    try:
        with os.fdopen(fd, "wb") as stream:
            stream.write(content)
            stream.flush()
            os.fsync(stream.fileno())
        if previous:
            kwargs = {} if WINDOWS else {"src_dir_fd": parent, "dst_dir_fd": parent}
            os.rename(child(parent, name), child(parent, backup), **kwargs)
            try:
                # Compare the actual displaced object, including edits since the first read.
                displaced, metadata = snapshot(parent, backup)
                if displaced != previous[0] or not os.path.samestat(metadata, previous[1]):
                    raise ValueError("The note changed. Read it again before editing.")
                link(parent, stage, name)
            except Exception as original:
                try:
                    link(parent, backup, name)
                except OSError:
                    raise ValueError("Concurrent change. Prior file retained beside the note as " + backup) from original
                unlink(parent, backup)
                raise
        else:
            link(parent, stage, name)
    finally:
        unlink(parent, stage)
    return backup if previous else None


def search(root, query):
    matches = []
    visited = 0
    skipped = 0
    unreadable = 0
    def walk(parent, prefix):
        nonlocal visited, skipped, unreadable
        with os.scandir(parent) as entries:
            for entry in entries:
                visited += 1
                if visited > 1000:
                    return True
                try:
                    validate(entry.name)
                except ValueError:
                    continue
                id_ = prefix + entry.name
                if WINDOWS and entry.stat(follow_symlinks=False).st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT:
                    continue
                if entry.is_dir(follow_symlinks=False):
                    if prefix.count("/") >= 64:
                        return True
                    with directory(parent, entry.name) as sub:
                        if walk(sub, id_ + "/"):
                            return True
                elif entry.is_file(follow_symlinks=False) and entry.name.lower().endswith(".md"):
                    try:
                        text = snapshot(parent, entry.name)[0].decode("utf-8")
                    except OverflowError:
                        skipped += 1
                        continue
                    except (ValueError, OSError):
                        # An inaccessible, changed or non-UTF-8 file must not hide other matches.
                        unreadable += 1
                        continue
                    hit = query.search(text)
                    if hit:
                        matches.append({"id": id_, "excerpt": text[max(0,hit.start()-100):hit.end()+100]})
                        if len(matches) == 20:
                            return True
        return False
    truncated = walk(root, "")
    return {"matches": matches, "truncated": truncated, "skippedOversized": skipped,
            "skippedUnreadable": unreadable}


def operate(request):
    root = Path(request["root"])
    if not root.is_absolute() or ".." in root.parts:
        raise ValueError("An absolute workspace directory is required.")
    with contextlib.ExitStack() as stack:
        parent = stack.enter_context(directory(Path(root.anchor) if WINDOWS else None, root.anchor))
        for name in root.parts[1:]:
            parent = stack.enter_context(directory(parent, name))
        st = os.stat(parent) if WINDOWS else os.fstat(parent)
        # Strings retain the full file identity across the JavaScript boundary.
        identity = [str(st.st_dev), str(st.st_ino)]
        op = request["op"]
        if op == "bind":
            return identity
        if identity != request["identity"]:
            raise ValueError("The granted directory changed. Check the folder and restart.")
        if op == "search":
            return search(parent, re.compile(re.escape(request["query"]), re.I))
        parts = request["id"].split("/")
        for name in parts:
            validate(name)
        name = parts[-1]
        if op != "mkdir" and not name.lower().endswith(".md"):
            raise ValueError("Expected a Markdown note.")
        for part in parts[:-1]:
            parent = stack.enter_context(directory(parent, part))
        if op == "mkdir":
            os.mkdir(child(parent, name), **at(parent))
        elif op == "create":
            publish(parent, name, request["content"].encode())
        else:
            data, metadata = snapshot(parent, name)
            version = hashlib.sha256(data).hexdigest()
            text = data.decode("utf-8")
            if op == "read":
                return {"text": text, "version": version}
            if op != "edit" or request["version"] != version:
                raise ValueError("The note version changed. Read it again.")
            old = request["oldText"]
            if not old or text.find(old) < 0 or text.find(old, text.find(old) + 1) >= 0:
                raise ValueError("The selected text must occur exactly once.")
            edited = text.replace(old, request["newText"], 1).encode()
            if edited == data:
                return {"id": request["id"], "version": version}
            backup = publish(parent, name, edited, (data, metadata))
            return {"id": request["id"], "version": hashlib.sha256(edited).hexdigest(),
                    "previousFile": "/".join(parts[:-1] + [backup])}
        return {"id": request["id"]}


if __name__ == "__main__":
    try:
        print(json.dumps({"result": operate(json.load(sys.stdin))}))
    except OSError as error:
        print(json.dumps({"error": error.strerror or "Filesystem operation failed."}))
    except (ValueError, OverflowError) as error:
        print(json.dumps({"error": str(error)}))
