"""Independently compute the pilot's quantitative answers and execute code/SQL cases."""
from contextlib import closing, redirect_stdout
from fractions import Fraction
from io import StringIO
from pathlib import Path
import heapq
import json
import sqlite3
import unittest

import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[1]
PACK = json.loads((ROOT / 'site/data/vinuni-pilot-v1.json').read_text(encoding='utf-8'))
QUESTIONS = {q['id']: q for q in PACK['questions']}


def key(id):
    q = QUESTIONS['VAP-' + id]
    return next(o['text'] for o in q['options'] if o['optionId'] in q['correctOptionIds'])


def run(source):
    output = StringIO()
    with redirect_stdout(output):
        exec(compile(source, '<authored pilot fixture>', 'exec'), {})
    return output.getvalue().strip()


class Knowledge(unittest.TestCase):
    def test_pca(self):
        eigenvalues = np.linalg.eigvalsh([[5, 2], [2, 2]])
        self.assertAlmostEqual(float(Fraction(key('A01'))), eigenvalues[-1] / sum(eigenvalues))
        self.assertEqual(np.linalg.eigvalsh([[4, 1], [1, 4]]).tolist(), [3, 5])

    def test_newton(self):
        point = np.linalg.solve([[2, 2], [2, 8]], [4, 0])
        reported = [float(Fraction(x)) for x in key('A02').replace('−', '-').strip('()').split(',')]
        np.testing.assert_allclose(reported, point)
        np.testing.assert_allclose(np.linalg.solve([[2, 2], [2, 8]], [6, 0]), [4, -1])

    def test_bayes(self):
        cases = 10_000
        true_alerts = cases * Fraction(2, 100) * Fraction(9, 10)
        false_alerts = cases * Fraction(98, 100) * Fraction(5, 100)
        self.assertEqual(Fraction(key('A03')), true_alerts / (true_alerts + false_alerts))
        self.assertEqual(true_alerts / (true_alerts + Fraction(98)), Fraction(90, 139))

    def test_bonferroni(self):
        p = [Fraction(v, 1000) for v in [9, 12, 19, 49]]
        self.assertEqual([i for i, x in enumerate(p) if x <= Fraction(5, 100) / len(p)], [0, 1])
        self.assertEqual(key('A04'), 'Hai chỉ số đầu')

    def test_cost_threshold(self):
        candidate = next(Fraction(n, 100) for n in range(101) if 10 * (100 - n) <= 40 * n)
        self.assertEqual(candidate, Fraction(key('A05').split()[-1].replace(',', '.')))

    def test_gradient(self):
        def loss(w):
            return (2 * max(0, w * 2 + 1) - 5) ** 2 / 2
        eps = 1e-5
        self.assertAlmostEqual((loss(1 + eps) - loss(1 - eps)) / (2 * eps), int(key('A06')), places=6)
        self.assertEqual(loss(-1 + eps), loss(-1 - eps))

    def test_generator(self):
        source = QUESTIONS['VAP-B01']['code']
        self.assertEqual(run(source), key('B01'))
        self.assertEqual(run(source.replace('x > 1', 'x > 4')), '(-1, [], [])')

    def test_closure(self):
        source = QUESTIONS['VAP-B02']['code']
        self.assertEqual(run(source), key('B02'))
        self.assertEqual(run(source.replace('range(3)', 'range(0)')), '[]')

    def test_broadcast(self):
        x, y = np.zeros((2, 1, 3)), np.zeros((1, 4, 1))
        self.assertEqual(str((x + y).sum(axis=1, keepdims=True).shape), key('B03'))
        with self.assertRaises(ValueError):
            x + np.zeros((1, 4, 2))

    def test_dense_rank(self):
        with closing(sqlite3.connect(':memory:')) as db:
            db.executescript('CREATE TABLE s (id, score); INSERT INTO s VALUES (1,90),(2,90),(3,80),(4,60);')
            query = '''SELECT id FROM (
                SELECT id,DENSE_RANK() OVER(ORDER BY score DESC) AS r FROM s
            ) WHERE r<=2 ORDER BY id'''
            self.assertEqual(', '.join(str(row[0]) for row in db.execute(query)), key('B04'))
            db.execute('INSERT INTO s VALUES(5,80)')
            self.assertEqual(list(db.execute(query)), [(1,), (2,), (3,), (5,)])

    def test_left_join(self):
        with closing(sqlite3.connect(':memory:')) as db:
            db.executescript("""CREATE TABLE customers (id); INSERT INTO customers VALUES(1),(2),(3);
                 CREATE TABLE orders (id,cid,status);
                 INSERT INTO orders VALUES(11,1,'PAID'),(12,1,'PENDING'),(21,2,'PENDING');""")
            query = """SELECT COUNT(o.id) FROM customers c LEFT JOIN orders o
                       ON c.id=o.cid AND o.status='PAID' GROUP BY c.id ORDER BY c.id"""
            self.assertEqual(str(tuple(row[0] for row in db.execute(query))), key('B05'))
            db.execute("INSERT INTO orders VALUES (13,1,'PAID')")
            self.assertEqual(tuple(row[0] for row in db.execute(query)), (2, 0, 0))

    def test_heap(self):
        self.assertIn('min-heap', key('B06'))
        for values, k in [([4, 8, 1, 9, 9], 2), ([3, 2], 4), ([-10, -2, -4], 2)]:
            self.assertEqual(heapq.nlargest(k, iter(values)), sorted(values, reverse=True)[:k])

    def test_join_cardinality(self):
        self.assertIn("validate='many_to_one'", key('B07'))
        events = pd.DataFrame({'customer': ['X'] * 12})
        customer = pd.DataFrame({'customer': ['X', 'X'], 'active': [True, False]})
        with self.assertRaises(pd.errors.MergeError):
            events.merge(customer, on='customer', how='left', validate='many_to_one')
        self.assertEqual(len(events.merge(customer.iloc[:0], on='customer', how='left', validate='many_to_one')), 12)

    def test_half_open_interval(self):
        self.assertIn('t=24', key('B08'))
        closed = [a <= 24 <= b for a, b in [(0, 24), (24, 48)]]
        half_open = [a <= 24 < b for a, b in [(0, 24), (24, 48)]]
        self.assertEqual((closed, half_open), ([True, True], [False, True]))

    def test_micro_f1(self):
        tp, fp, fn = np.sum([[8, 2, 0], [2, 0, 8]], axis=0).tolist()
        self.assertEqual(Fraction(2 * tp, 2 * tp + fp + fn), Fraction(key('C02')))

    def test_cost(self):
        dollars = (10_000 * 2 + 2_500 * 12) // 1_000
        self.assertEqual(f'{dollars} USD', key('C08'))

    def test_intersection_over_union(self):
        iou = Fraction(30, 60 + 50 - 30)
        self.assertIn(str(float(iou)).replace('.', ','), key('C09'))
        self.assertLess(iou, Fraction(2, 5))

    def test_fairness_rate(self):
        self.assertEqual(Fraction(29, 100) - Fraction(12, 100), Fraction(17, 100))
        self.assertEqual(Fraction(3, 10), Fraction(30, 100))


if __name__ == '__main__':
    unittest.main()
