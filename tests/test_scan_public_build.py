import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parent.parent
SCANNER = PROJECT_ROOT / 'scripts' / 'scan-public-build.py'


class PublicBuildScannerTests(unittest.TestCase):
    def scan(self, contents, filename='artifact.txt'):
        with tempfile.TemporaryDirectory() as temporary_directory:
            build_directory = Path(temporary_directory)
            (build_directory / filename).write_text(contents, encoding='utf-8')
            return subprocess.run(
                [sys.executable, str(SCANNER), str(build_directory)],
                capture_output=True,
                text=True,
                check=False,
            )

    def test_rejects_private_identifiers_paths_tokens_and_real_platform_urls(self):
        dangerous_values = [
            r'D:\AI第二大脑_内容创作系统',
            'C:/private/material-library',
            'ou_865f0b7fedec1a20aaed48cbf73eb12d',
            'xsec_token=secret',
            'xsec_token: secret',
            'FEISHU_APP_SECRET=secret',
            'FEISHU_APP_SECRET: secret',
            'Authorization=Bearer secret',
            'https://www.xiaohongshu.com/explore/real-note-id',
        ]

        for value in dangerous_values:
            with self.subTest(value=value):
                result = self.scan(value)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn('PUBLIC_BUILD_SCAN_FAILED', result.stderr)

    def test_rejects_environment_and_log_artifacts_by_filename(self):
        for filename in ['.env', '.env.local', 'session.log']:
            with self.subTest(filename=filename):
                result = self.scan('sanitized content', filename)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn('PUBLIC_BUILD_SCAN_FAILED', result.stderr)

    def test_allows_sanitized_demo_evidence(self):
        result = self.scan('demo-note-001\n本批采集笔记数 10')

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('PUBLIC_BUILD_SCAN_OK', result.stdout)


if __name__ == '__main__':
    unittest.main()
