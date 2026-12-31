"""Every window size with real clicks, plus blocked network, 2027 and print. python3 tests/sizes.py <folder for screenshots>"""
import subprocess, sys, os, pathlib
here = pathlib.Path(__file__).resolve().parent; base = here.parent.as_uri() + '/'; out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for batch in ([('1720','1440','1'),('1720','1440','1.5'),('1920','1080','1')],[('1920','1080','1.5'),('1366','768','1'),('1366','768','1.5')]):
    ps = [subprocess.Popen(['node', str(here/'check.mjs'), base, out, *a], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for a in batch]
    for p in ps:
        for l in p.communicate(timeout=240)[0].splitlines():
            if 'outside requests' not in l: print(l[:420])
print(subprocess.run(['node', str(here/'extra.mjs'), base, out], capture_output=True, text=True).stdout)
