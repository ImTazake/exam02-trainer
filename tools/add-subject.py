"""Add or replace an original exam subject: python3 tools/add-subject.py <id> <file.txt>

Subjects are kept as plain text in src/exercises/subjects.js (one JSON string per exercise).
"""
import json, re, sys, pathlib

path = pathlib.Path(__file__).resolve().parent.parent / 'src/exercises/subjects.js'
HEADER = ('// Original exam subjects (plain text), shown as-is in the side panel.\n'
          '// Edit with: python3 tools/add-subject.py <id> <file.txt>\n')

subjects = {}
if path.exists():
    body = path.read_text()
    subjects = json.loads(body[body.index('{'):body.rindex('}') + 1])

ex_id, src = sys.argv[1], sys.argv[2]
subjects[ex_id] = pathlib.Path(src).read_text().strip('\n') + '\n'
out = HEADER + 'export default ' + json.dumps(dict(sorted(subjects.items())), indent=2, ensure_ascii=False) + ';\n'
path.write_text(out)
print(f'{ex_id}: {len(subjects[ex_id].splitlines())} linhas; total {len(subjects)} subjects')
