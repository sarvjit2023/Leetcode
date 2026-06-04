#!/usr/bin/env python3
"""
Regenerate the unique_questions_with_companies.json manifest
to capture all unique questions and their company associations.
"""

import os
import csv
from collections import defaultdict

def parse_csv(filepath):
    """Parse a CSV file and return rows as list of dicts."""
    questions = []
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                questions.append(row)
    except Exception as e:
        print(f"Error reading {filepath}: {e}")
    return questions

def main():
    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    # Dictionary to collect questions by ID
    questions_by_id = {}
    company_set = set()
    
    # Scan all company folders
    company_count = 0
    for company_folder in sorted(os.listdir(repo_root)):
        company_path = os.path.join(repo_root, company_folder)
        if not os.path.isdir(company_path) or company_folder.startswith('.'):
            continue
        
        # Check if this is a company folder (should have CSV files)
        all_csv_path = os.path.join(company_path, 'all.csv')
        if not os.path.exists(all_csv_path):
            continue
        
        company_count += 1
        company_name = company_folder.replace('-', ' ').title()
        
        # Parse all.csv for this company
        questions = parse_csv(all_csv_path)
        
        for q in questions:
            q_id = q.get('ID', '').strip()
            if not q_id:
                continue
            
            if q_id not in questions_by_id:
                # First time seeing this question
                questions_by_id[q_id] = {
                    'ID': q_id,
                    'URL': q.get('URL', '').strip(),
                    'Title': q.get('Title', '').strip(),
                    'Difficulty': q.get('Difficulty', '').strip(),
                    'Acceptance %': q.get('Acceptance %', '').strip(),
                    'Frequency %': q.get('Frequency %', '').strip(),
                    'companies': set()
                }
            
            # Add company association
            if company_name:
                questions_by_id[q_id]['companies'].add(company_name)
                company_set.add(company_name)
    
    print(f"Scanned {company_count} company folders")
    print(f"Found {len(questions_by_id)} unique questions")
    print(f"Found {len(company_set)} unique companies")
    
    # Convert companies set to sorted list
    final_questions = []
    for q_id in sorted(questions_by_id.keys(), key=lambda x: int(x) if x.isdigit() else float('inf')):
        q = questions_by_id[q_id]
        q['companies'] = sorted(list(q['companies']))
        final_questions.append(q)
    
    # Generate output JSON
    output = {
        'count': len(final_questions),
        'company_count': len(company_set),
        'questions': final_questions
    }
    
    import json
    output_path = os.path.join(os.path.dirname(__file__), 'unique_questions_with_companies.json')
    with open(output_path, 'w') as f:
        json.dump(output, f, indent=2)
    
    print(f"\nGenerated {output_path}")
    print(f"Total Entries: {sum(len(q['companies']) for q in final_questions)}")
    print(f"Unique Questions: {len(final_questions)}")
    print(f"Unique Companies: {len(company_set)}")

if __name__ == '__main__':
    main()
