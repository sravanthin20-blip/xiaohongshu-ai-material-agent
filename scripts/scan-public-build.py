import re
import sys
from pathlib import Path


PATTERNS = {
    'windows absolute path': re.compile(r'(?i)\b[a-z]:[\\/]'),
    'feishu user or chat id': re.compile(r'\b(?:ou|oc)_[a-z0-9]+\b', re.IGNORECASE),
    'xsec token': re.compile(r'\bxsec_token\b\s*["\']?\s*[:=]', re.IGNORECASE),
    'cookie credential': re.compile(r'\bcookie\b\s*["\']?\s*[:=]', re.IGNORECASE),
    'secret credential': re.compile(r'\b[a-z0-9_]*secret\b\s*["\']?\s*[:=]', re.IGNORECASE),
    'authorization credential': re.compile(r'\bauthorization\b\s*["\']?\s*[:=]', re.IGNORECASE),
    'real xiaohongshu url': re.compile(r'https?://(?:www\.)?xiaohongshu\.com/(?:explore|user/profile)/', re.IGNORECASE),
}
FORBIDDEN_FILENAMES = ('.env',)
FORBIDDEN_SUFFIXES = ('.log',)


def scan_file(file_path):
    relative_name = file_path.name.lower()
    if relative_name.startswith(FORBIDDEN_FILENAMES) or relative_name.endswith(FORBIDDEN_SUFFIXES):
        return f'forbidden artifact filename: {file_path.name}'

    try:
        contents = file_path.read_text(encoding='utf-8')
    except (OSError, UnicodeDecodeError) as error:
        return f'unreadable text artifact: {file_path.name} ({error.__class__.__name__})'

    for label, pattern in PATTERNS.items():
        if pattern.search(contents):
            return f'forbidden {label}: {file_path.name}'
    return None


def main():
    if len(sys.argv) != 2:
        print('PUBLIC_BUILD_SCAN_FAILED: expected exactly one build directory', file=sys.stderr)
        return 1

    build_directory = Path(sys.argv[1])
    if not build_directory.is_dir():
        print('PUBLIC_BUILD_SCAN_FAILED: build directory is missing or invalid', file=sys.stderr)
        return 1

    failures = []
    try:
        files = [path for path in build_directory.rglob('*') if path.is_file()]
    except OSError as error:
        print(f'PUBLIC_BUILD_SCAN_FAILED: cannot enumerate build directory ({error.__class__.__name__})', file=sys.stderr)
        return 1

    for file_path in files:
        failure = scan_file(file_path)
        if failure:
            failures.append(failure)

    if failures:
        for failure in failures:
            print(f'PUBLIC_BUILD_SCAN_FAILED: {failure}', file=sys.stderr)
        return 1

    print('PUBLIC_BUILD_SCAN_OK')
    return 0


if __name__ == '__main__':
    sys.exit(main())
