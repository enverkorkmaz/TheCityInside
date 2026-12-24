"""Reads running programs from Windows. No admin rights, no window titles, no command lines."""
import ctypes as C
import os
import struct
from ctypes import wintypes as W
from functools import lru_cache

ntdll, k32 = C.WinDLL("ntdll"), C.WinDLL("kernel32", use_last_error=True)
user32, dwm, ver = C.WinDLL("user32"), C.WinDLL("dwmapi"), C.WinDLL("version")
k32.OpenProcess.restype = W.HANDLE
k32.OpenProcess.argtypes = [W.DWORD, W.BOOL, W.DWORD]
k32.CloseHandle.argtypes = [W.HANDLE]
k32.QueryFullProcessImageNameW.argtypes = [W.HANDLE, W.DWORD, W.LPWSTR, C.POINTER(W.DWORD)]
user32.GetWindow.restype = W.HWND
user32.GetWindow.argtypes = [W.HWND, W.UINT]
user32.GetForegroundWindow.restype = W.HWND
k32.GetTickCount.restype = W.DWORD
user32.IsWindowVisible.argtypes = [W.HWND]
user32.GetWindowLongW.argtypes = [W.HWND, C.c_int]
user32.GetWindowThreadProcessId.argtypes = [W.HWND, C.POINTER(W.DWORD)]
dwm.DwmGetWindowAttribute.argtypes = [W.HWND, W.DWORD, C.c_void_p, W.DWORD]
ver.VerQueryValueW.argtypes = [C.c_void_p, W.LPCWSTR, C.POINTER(C.c_void_p), C.POINTER(W.UINT)]
CALLBACK = C.WINFUNCTYPE(W.BOOL, W.HWND, W.LPARAM)
user32.EnumWindows.argtypes = [CALLBACK, W.LPARAM]
user32.EnumChildWindows.argtypes = [W.HWND, CALLBACK, W.LPARAM]
EPOCH = 116444736000000000  # 1601 to 1970 in 100 ns steps
_size = 1 << 20


def processes():
    """One system call for every process: pid, name, private memory, CPU seconds, start time."""
    global _size
    while True:
        buffer, needed = C.create_string_buffer(_size), W.ULONG()
        status = ntdll.NtQuerySystemInformation(5, buffer, _size, C.byref(needed)) & 0xFFFFFFFF
        if status != 0xC0000004:
            break
        _size = needed.value + (1 << 18)
    if status:
        raise OSError(f"NtQuerySystemInformation {status:#x}")
    data, base, at, rows = buffer.raw, C.addressof(buffer), 0, []
    while True:
        step, = struct.unpack_from("<I", data, at)
        private, = struct.unpack_from("<q", data, at + 8)
        created, user, kernel = struct.unpack_from("<3q", data, at + 32)
        length, = struct.unpack_from("<H", data, at + 56)
        name_at, = struct.unpack_from("<Q", data, at + 64)
        pid, = struct.unpack_from("<Q", data, at + 80)
        if pid:  # pid 0 is idle time
            start = name_at - base
            name = data[start:start + length].decode("utf-16-le", "replace") if name_at else ""
            rows.append(dict(pid=pid, name=name, mb=private / 1048576, cpu=(user + kernel) / 1e7,
                             started=(created - EPOCH) / 1e7, created=created))
        if not step:
            return rows
        at += step


def _pid(hwnd):
    pid = W.DWORD()
    user32.GetWindowThreadProcessId(hwnd, C.byref(pid))
    return pid.value


def windowed():
    """Pids that own a normal window. Only ownership is read, never the title."""
    found = set()

    @CALLBACK
    def top(hwnd, _):
        cloaked = W.DWORD()
        dwm.DwmGetWindowAttribute(hwnd, 14, C.byref(cloaked), 4)
        if user32.IsWindowVisible(hwnd) and not cloaked.value and not user32.GetWindow(hwnd, 4) \
                and not user32.GetWindowLongW(hwnd, -20) & 0x80:
            found.add(_pid(hwnd))

            @CALLBACK
            def child(inner, _):  # Store apps live inside a frame owned by another process
                found.add(_pid(inner))
                return True
            user32.EnumChildWindows(hwnd, child, 0)
        return True
    user32.EnumWindows(top, 0)
    return found


def in_front():
    """Pids behind the window the user is working in, or nothing after five idle minutes."""
    class Last(C.Structure):
        _fields_ = [("size", W.UINT), ("time", W.DWORD)]
    last = Last(C.sizeof(Last))
    user32.GetLastInputInfo(C.byref(last))
    if ((k32.GetTickCount() - last.time) & 0xFFFFFFFF) > 300_000:
        return set()
    hwnd = user32.GetForegroundWindow()
    if not hwnd:
        return set()
    found = {_pid(hwnd)}

    @CALLBACK
    def child(inner, _):
        found.add(_pid(inner))
        return True
    user32.EnumChildWindows(hwnd, child, 0)
    return found


@lru_cache(4096)
def path(pid, created):  # created keeps a reused pid from returning the old path
    handle = k32.OpenProcess(0x1000, False, pid)
    if not handle:
        return ""
    try:
        size = W.DWORD(32768)
        text = C.create_unicode_buffer(size.value)
        return text.value if k32.QueryFullProcessImageNameW(handle, 0, text, C.byref(size)) else ""
    finally:
        k32.CloseHandle(handle)


@lru_cache(1024)
def description(file):
    """The friendly name stored in the program file, such as "Google Chrome"."""
    size = ver.GetFileVersionInfoSizeW(file, None)
    if not size:
        return ""
    data, value, length = C.create_string_buffer(size), C.c_void_p(), W.UINT()
    if not ver.GetFileVersionInfoW(file, 0, size, data):
        return ""
    if not ver.VerQueryValueW(data, "\\VarFileInfo\\Translation", C.byref(value), C.byref(length)) or length.value < 4:
        return ""
    lang, page = struct.unpack("<HH", C.string_at(value, 4))
    if not ver.VerQueryValueW(data, f"\\StringFileInfo\\{lang:04x}{page:04x}\\FileDescription", C.byref(value), C.byref(length)):
        return ""
    return C.wstring_at(value).strip()


def memory_load():
    class Status(C.Structure):
        _fields_ = [("length", W.DWORD), ("load", W.DWORD)] + [(f"n{i}", C.c_ulonglong) for i in range(7)]
    status = Status(C.sizeof(Status))
    k32.GlobalMemoryStatusEx(C.byref(status))
    return status.load


CORES = os.cpu_count() or 1
WINDIR = os.environ.get("SystemRoot", "C:\\Windows").lower() + "\\"
