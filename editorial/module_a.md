
- A001–A025: biên tập đề, 4 giải thích, lời giải từng bước và thuật ngữ. `python tests/bank_quality.py --ids ...`: 25 records validated; flagged correct-answer length: []

- A026–A050: biên tập đề, 4 giải thích, lời giải từng bước và thuật ngữ. `python tests/bank_quality.py --ids ...`: 25 records validated; flagged correct-answer length: []

- A051–A075: biên tập đề, 4 giải thích, lời giải từng bước và thuật ngữ. `python tests/bank_quality.py --ids ...`: 25 records validated; flagged correct-answer length: []

- A076–A100: biên tập đề, 4 giải thích, lời giải từng bước và thuật ngữ. `python tests/bank_quality.py --ids ...`: 25 records validated; flagged correct-answer length: []

- A101–A125: biên tập đề, 4 giải thích, lời giải từng bước và thuật ngữ. `python tests/bank_quality.py --ids ...`: 25 records validated; flagged correct-answer length: []

- A126–A150: biên tập đề, 4 giải thích, lời giải từng bước và thuật ngữ. `python tests/bank_quality.py --ids ...`: 25 records validated; flagged correct-answer length: []

- A151–A160: biên tập đề, 4 giải thích, lời giải từng bước và thuật ngữ. `python tests/bank_quality.py --ids ...`: 10 records validated; flagged correct-answer length: []

- Rà soát thuật ngữ bổ sung: A006, A008, A014, A033, A081, A122, A123, A128, A080, A052. PASS 10 câu.

## Xác minh cuối module A
- `python tests/bank_quality.py --module A`: PASS 160/160, không có cờ độ dài.
- So với snapshot revision 3: giữ nguyên cả 160 khóa và chuỗi đáp án đúng.
- 144 kết quả số được tính độc lập từ 128 biểu thức trong tests/math_questions.json và 16 biểu thức A017–A032: PASS.
- 160 câu có teaching, ít nhất 3 bước và thuật ngữ; không còn câu tiếng Anh trong reasons qua kiểm tra mẫu từ khóa.
- Không còn lựa chọn tương đương số học trong các câu có bốn đáp án số. A092 bỏ 2.000 trùng 2; A147 bỏ dấu phẩy gây nhập nhằng 43,200; A145 thay hai phương án nhiễu bằng sai lầm tính macro/weighted có thể giải thích rõ.
