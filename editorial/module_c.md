
- C001–C024: PASS — 24 records validated; flagged correct-answer length: []

- C025–C052: PASS — 28 records validated; flagged correct-answer length: []

- C053–C080: PASS — 28 records validated; flagged correct-answer length: []

- C081–C108: PASS — 28 records validated; flagged correct-answer length: []

- C109–C136: PASS — 28 records validated; flagged correct-answer length: []

- C137–C164: PASS — 28 records validated; flagged correct-answer length: []

- C165–C192: PASS — 28 records validated; flagged correct-answer length: []

- C193–C220: PASS — 28 records validated; flagged correct-answer length: []

## Final checks
- `python tests/bank_quality.py --module C`: PASS 220/220.
- Editorial structure: PASS 220 unique IDs/prompts, 220 unchanged keys, teaching complete with >=3 steps and defined terms.
- All prompts/options/reasons rewritten in Vietnamese; numerical explanations corrected where original text misdescribed distractors (C017–C024).
- C059 explicitly concerns missing income cells; missingness flag retained alongside filled income. No claim that refusing to answer proves a particular missing-data mechanism.
- All 8 batches: C001–C024, C025–C052, C053–C080, C081–C108, C109–C136, C137–C164, C165–C192, C193–C220.

- Final common-mistake review: C025–C220 now explicitly names a plausible distractor and gives its question-specific rejection reason. Seven batches of 28 revalidated PASS.
