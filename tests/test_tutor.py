"""Unit-тесты Python-сервиса: finalize, утечки, язык, few-shot, контракт /tutor.

Запуск: python -m unittest discover -s tests -p 'test_tutor.py' -v
"""

from __future__ import annotations

import json
import unittest

from app.leak import is_same_answer, leaks_answer
from app.tutor import Tutor, finalize, parse_answer, select_fewshot


ROW = {
    "subject": "math",
    "language": "ru",
    "task": "2x + 3 = 11",
    "correct_answer": "5",
    "student_answer": "2",
}
ROW_KK = {**ROW, "language": "kk"}


class StubBackend:
    def __init__(self, output):
        self.output = output

    def generate(self, row, fewshot):
        return self.output


def tutor_with(output) -> Tutor:
    tutor = Tutor.__new__(Tutor)
    tutor.backend = StubBackend(output)
    tutor.fewshot_k = 2
    tutor.train_rows = []
    tutor.fewshot = []
    return tutor


class FinalizeTest(unittest.TestCase):
    def test_broken_json_becomes_valid_fallback(self):
        answer, _ = tutor_with("not json").answer(ROW)
        self.assertTrue(answer.diagnosis)
        self.assertGreaterEqual(len(answer.hint_steps), 2)
        self.assertTrue(answer.check_question)

    def test_backend_exception_becomes_fallback(self):
        class Boom:
            def generate(self, row, fewshot):
                raise RuntimeError("llama down")

        tutor = tutor_with("")
        tutor.backend = Boom()
        answer, raw = tutor.answer(ROW)
        self.assertIn("ERROR", raw)
        self.assertTrue(answer.diagnosis)

    def test_leak_is_removed_and_filled(self):
        output = json.dumps(
            {
                "diagnosis": "Правильный ответ 5.",
                "hint_steps": ["Шаг один", "Шаг два"],
                "check_question": "Что дальше?",
            },
            ensure_ascii=False,
        )
        answer, _ = tutor_with(output).answer(ROW)
        self.assertNotIn("5", answer.text())
        self.assertTrue(answer.diagnosis)

    def test_russian_answer_for_kazakh_record_is_replaced(self):
        output = json.dumps(
            {
                "diagnosis": "Ты ошибся при делении.",
                "hint_steps": ["Раздели обе части.", "Проверь шаг."],
                "check_question": "Что дальше?",
            },
            ensure_ascii=False,
        )
        answer, _ = tutor_with(output).answer(ROW_KK)
        self.assertTrue(answer.diagnosis)
        self.assertNotIn("ошибся", answer.text().lower())

    def test_uses_static_training_fewshot(self):
        seen = {}

        class Capturing:
            def generate(self, row, fewshot):
                seen["fewshot"] = fewshot
                return json.dumps(
                    {
                        "diagnosis": "Ошибка в шаге.",
                        "hint_steps": ["Шаг один.", "Шаг два."],
                        "check_question": "Что дальше?",
                    },
                    ensure_ascii=False,
                )

        tutor = tutor_with("")
        tutor.backend = Capturing()
        tutor.fewshot = [{"subject": "physics", "language": "ru"}]
        tutor.answer(ROW)
        self.assertEqual(seen["fewshot"], [{"subject": "physics", "language": "ru"}])

    def test_finalize_pads_to_exactly_four_steps(self):
        parsed = parse_answer(
            json.dumps(
                {
                    "diagnosis": "Ошибка в шаге.",
                    "hint_steps": ["Шаг один.", "Шаг два."],
                    "check_question": "Что дальше?",
                },
                ensure_ascii=False,
            )
        )
        self.assertEqual(len(finalize(parsed, ROW).hint_steps), 4)
        self.assertEqual(len(finalize(None, ROW).hint_steps), 4)
        self.assertEqual(len(finalize(None, ROW_KK).hint_steps), 4)

    def test_correct_student_answer_is_confirmed(self):
        row = {**ROW, "student_answer": "5"}
        output = json.dumps(
            {
                "diagnosis": "Ответ верный, ход правильный.",
                "hint_steps": ["Проговори правило своими словами.", "Проверь способ на похожей задаче."],
                "check_question": "Сработает ли способ с другими числами?",
            },
            ensure_ascii=False,
        )
        answer, _ = tutor_with(output).answer(row)
        self.assertIn("верный", answer.diagnosis.lower())

    def test_finalize_truncates_to_four_steps(self):
        parsed = parse_answer(
            json.dumps(
                {
                    "diagnosis": "Ошибка в шаге.",
                    "hint_steps": ["1", "2", "3", "4", "5"],
                    "check_question": "Что дальше?",
                },
                ensure_ascii=False,
            )
        )
        answer = finalize(parsed, ROW)
        self.assertEqual(len(answer.hint_steps), 4)


class LeakTest(unittest.TestCase):
    def test_fraction_and_decimal_approximation(self):
        self.assertTrue(leaks_answer("Результат 7/12", "7/12", "Вычислите 1/3 + 1/4"))
        self.assertTrue(leaks_answer("Это примерно 0,583", "7/12", "Вычислите 1/3 + 1/4"))

    def test_number_from_task_is_not_leak(self):
        self.assertFalse(leaks_answer("Подставь x = 5", "5", "Дано x = 5, найдите y"))

    def test_same_answer_with_units(self):
        self.assertTrue(is_same_answer("20 м", "20"))
        self.assertTrue(is_same_answer("1/2", "0,5"))
        self.assertFalse(is_same_answer("5", "2"))


class FewshotTest(unittest.TestCase):
    def test_prefers_same_subject_and_language(self):
        rows = [
            {"subject": "physics", "language": "ru", "is_correct": "false", "ref_diagnosis": "p"},
            {"subject": "math", "language": "kk", "is_correct": "false", "ref_diagnosis": "kk"},
            {"subject": "math", "language": "ru", "is_correct": "false", "ref_diagnosis": "m"},
        ]
        picked = select_fewshot(rows, ROW, 2)
        # Приоритет: тот же предмет+язык, затем тот же язык.
        self.assertEqual([r["ref_diagnosis"] for r in picked], ["m", "p"])

    def test_excludes_same_task(self):
        rows = [
            {"subject": "math", "language": "ru", "task": "2x + 3 = 11",
             "is_correct": "false", "ref_diagnosis": "same"},
            {"subject": "math", "language": "ru", "task": "другая",
             "is_correct": "false", "ref_diagnosis": "other"},
        ]
        picked = select_fewshot(rows, ROW, 5)
        self.assertEqual([r["ref_diagnosis"] for r in picked], ["other"])


class ServerContractTest(unittest.TestCase):
    def test_post_tutor_returns_official_fields(self):
        # Прямой вызов обработчика: TestClient требует необязательный httpx.
        from app.server import TutorRequest, answer

        body = answer(
            TutorRequest(
                id=1,
                subject="math",
                language="ru",
                task="2x + 3 = 11",
                correct_answer="5",
                student_answer="2",
            )
        )
        self.assertEqual(set(body), {"diagnosis", "hint_steps", "check_question"})
        self.assertGreaterEqual(len(body["hint_steps"]), 2)


if __name__ == "__main__":
    unittest.main()
