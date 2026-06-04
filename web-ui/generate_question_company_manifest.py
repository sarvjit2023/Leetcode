import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
web_ui = Path(__file__).resolve().parent
companies_file = web_ui / 'companies.json'
output_file = web_ui / 'unique_questions_with_companies.json'

with companies_file.open('r', encoding='utf-8') as f:
    manifest = json.load(f)

questions = {}
company_lookup = {}
for company in manifest.get('companies', []):
    company_id = company['id']
    company_name = company['name']
    company_folder = root / company['folder']
    csv_path = company_folder / 'all.csv'
    if not csv_path.exists():
        continue
    with csv_path.open('r', encoding='utf-8', newline='') as f:
        reader = csv.DictReader(f)
        for row in reader:
            qid = row.get('ID', '').strip()
            if not qid:
                continue
            if qid not in questions:
                questions[qid] = {
                    'ID': qid,
                    'URL': row.get('URL', '').strip(),
                    'Title': row.get('Title', '').strip(),
                    'Difficulty': row.get('Difficulty', '').strip(),
                    'Acceptance %': row.get('Acceptance %', '').strip(),
                    'Frequency %': row.get('Frequency %', '').strip(),
                    'companies': [],
                }
            question = questions[qid]
            if company_name not in question['companies']:
                question['companies'].append(company_name)

for q in questions.values():
    q['companies'].sort(key=lambda x: x.lower())

sorted_questions = sorted(questions.values(), key=lambda q: (int(q['ID']) if q['ID'].isdigit() else float('inf')))
output = {
    'count': len(sorted_questions),
    'questions': sorted_questions,
}
with output_file.open('w', encoding='utf-8') as f:
    json.dump(output, f, indent=2, ensure_ascii=False)

print(f'Wrote {output_file} with {len(sorted_questions)} questions')
