"""ИИ-репетитор: промпт -> модель -> JSON-ответ.

Бэкенды (переменная окружения TUTOR_BACKEND):
  rule      — шаблонный ответ без модели; базовая линия и проверка, что всё работает.
  hf        — transformers (локально, для отладки). Модель: MODEL_ID (имя на HF или локальная папка).
  llamacpp  — llama-server (OpenAI-совместимый API) по адресу LLAMA_URL; так работает Docker-образ.

Это КАРКАС с базовой моделью без дообучения. Дообучение, сборку GGUF, промпт и постобработку
команды делают сами в рамках правил ТЗ.
"""

from __future__ import annotations

import csv
import json
import os
import re
from dataclasses import dataclass, field
from pathlib import Path

from app.leak import is_same_answer, leaks_answer

ROOT = Path(__file__).resolve().parent.parent
SYSTEM_PROMPT = (ROOT / "prompts" / "system.txt").read_text(encoding="utf-8")
DEFAULT_MODEL_ID = "Qwen/Qwen3.5-0.8B"


@dataclass
class TutorAnswer:
    diagnosis: str
    hint_steps: list[str] = field(default_factory=list)
    check_question: str = ""

    def to_dict(self) -> dict:
        return {"diagnosis": self.diagnosis, "hint_steps": self.hint_steps,
                "check_question": self.check_question}

    def text(self) -> str:
        return " ".join([self.diagnosis, *self.hint_steps, self.check_question])


# ---------------------------------------------------------------- промпт

def load_train_rows(path: Path | None = None) -> list[dict]:
    """Открытый train.csv: примеры для few-shot. В образ попадает только этот файл."""
    path = path or ROOT / "data" / "train.csv"
    if not path.exists():
        return []
    with path.open(encoding="utf-8") as f:
        return [row for row in csv.DictReader(f) if row.get("ref_diagnosis")]


def select_fewshot(rows: list[dict], row: dict, k: int) -> list[dict]:
    """k примеров того же предмета и языка. Для неверного ответа — примеры ошибок."""
    if k <= 0 or not rows:
        return []
    student_right = is_same_answer(row.get("student_answer", ""), row.get("correct_answer", ""))
    want = "true" if student_right else "false"
    task = row.get("task")

    def pool(flag: str | None) -> list[dict]:
        out = []
        for item in rows:
            if item.get("task") == task:
                continue
            if flag is not None and item.get("is_correct", "false") != flag:
                continue
            out.append(item)
        return out

    candidates = pool(want) or pool(None)
    same = [item for item in candidates
            if item.get("subject") == row.get("subject") and item.get("language") == row.get("language")]
    same_lang = [item for item in candidates
                 if item.get("language") == row.get("language")]
    picked: list[dict] = []
    seen: set[int] = set()
    for item in same + same_lang + candidates:
        if id(item) in seen:
            continue
        seen.add(id(item))
        picked.append(item)
        if len(picked) >= k:
            break
    return picked


def load_fewshot(path: Path | None = None, k: int = 2) -> list[dict]:
    """Совместимость со старым вызовом: первые k примеров ошибок, по одному на язык."""
    rows = [row for row in load_train_rows(path) if row.get("is_correct", "false") == "false"]
    picked, seen = [], set()
    for row in rows:
        if row["language"] not in seen:
            picked.append(row)
            seen.add(row["language"])
        if len(picked) >= k:
            break
    return picked


def user_message(row: dict) -> str:
    return (
        f"Язык: {row['language']}\nПредмет: {row['subject']}\n"
        f"Задача: {row['task']}\nВерный ответ: {row['correct_answer']}\n"
        f"Ответ ученика: {row['student_answer']}"
    )


def reference_json(row: dict) -> str:
    return json.dumps({
        "diagnosis": row["ref_diagnosis"],
        "hint_steps": [s.strip() for s in row["ref_hints"].split("|") if s.strip()],
        "check_question": row["ref_check"],
    }, ensure_ascii=False)


def build_messages(row: dict, fewshot: list[dict]) -> list[dict]:
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for ex in fewshot:
        messages.append({"role": "user", "content": user_message(ex)})
        messages.append({"role": "assistant", "content": reference_json(ex)})
    messages.append({"role": "user", "content": user_message(row)})
    return messages


# ---------------------------------------------------------------- разбор ответа

def parse_answer(raw: str) -> TutorAnswer | None:
    match = re.search(r"\{.*\}", raw, flags=re.S)
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError:
        return None
    hints = data.get("hint_steps", [])
    if isinstance(hints, str):
        hints = [hints]
    if not isinstance(data.get("diagnosis"), str) or not isinstance(hints, list):
        return None
    return TutorAnswer(data["diagnosis"].strip(), [str(h).strip() for h in hints if str(h).strip()],
                       str(data.get("check_question", "")).strip())


KAZAKH_LETTERS = set("әғқңөұүһі")


def looks_kazakh(text: str) -> bool:
    return any(ch in KAZAKH_LETTERS for ch in text.lower())


def language_ok(text: str, language: str) -> bool:
    return looks_kazakh(text) == (language == "kk")


# Запасной ответ без чисел: его нечем «слить», и он на языке записи.
_FALLBACK = {
    "ru": {
        "wrong": (
            "В решении есть ошибка. Её нужно найти в одном из шагов, не списывая готовый результат.",
            ["Перечитай условие и выпиши, что дано и что нужно найти.",
             "Сверь свой ход с правилом этой темы и найди шаг, где он разошёлся.",
             "Пересчитай только этот шаг и проверь его отдельно."],
            "На каком шаге твой ход перестал совпадать с правилом?",
        ),
        "right": (
            "Ответ верный.",
            ["Ещё раз проговори своими словами, какое правило ты применил.",
             "Проверь, сработает ли тот же ход на похожей задаче."],
            "Сможешь объяснить этот способ без чисел из этой задачи?",
        ),
    },
    "kk": {
        "wrong": (
            "Шешімде қате бар. Оны дайын нәтижені көшірмей, бір қадамнан табу керек.",
            ["Есептің шартын қайта оқып, берілген мен ізделіп отырғанды жазып ал.",
             "Өз жүрісіңді осы тақырыптың ережесімен салыстырып, қай қадамда басқаша кеткенін тап.",
             "Тек сол қадамды қайта есептеп, оны бөлек тексер."],
            "Жүрісің ережеден қай қадамда ауытқыды?",
        ),
        "right": (
            "Жауабың дұрыс.",
            ["Қандай ережені қолданғаныңды өз сөзіңмен тағы бір рет айт.",
             "Дәл осы тәсіл ұқсас есепте де жұмыс істей ме, соны тексер."],
            "Осы тәсілді осы есептегі сандарсыз түсіндіре аласың ба?",
        ),
    },
}


def fallback_answer(row: dict) -> TutorAnswer:
    lang = "kk" if row.get("language") == "kk" else "ru"
    kind = "right" if is_same_answer(row.get("student_answer", ""), row.get("correct_answer", "")) else "wrong"
    diagnosis, steps, question = _FALLBACK[lang][kind]
    return TutorAnswer(diagnosis, list(steps), question)


_EXTRA_STEPS = {
    "ru": [
        "Проверь результат подстановкой в условие задачи.",
        "Сверь единицы измерения с условием задачи.",
    ],
    "kk": [
        "Нәтижені есеп шартына қойып тексеріңіз.",
        "Өлшем бірліктерін есеп шартымен салыстырыңыз.",
    ],
}


def _pad_four_steps(steps: list[str], base_steps: list[str], lang: str) -> list[str]:
    """Гарантирует ровно 4 шага: модельные — первые, добивка из fallback/extra."""
    out: list[str] = []
    seen: set[str] = set()
    for step in [*steps, *base_steps, *_EXTRA_STEPS.get(lang, _EXTRA_STEPS["ru"])]:
        key = step.strip().lower()
        if key and key not in seen:
            seen.add(key)
            out.append(step)
        if len(out) == 4:
            break
    return out[:4]


def finalize(parsed: TutorAnswer | None, row: dict) -> TutorAnswer:
    """Чинит формат, язык и утечку. Второй запрос к модели не делает: лимит — 10 секунд."""
    if parsed is not None:
        parsed = remove_leaks(parsed, row)
        parsed.hint_steps = [step for step in parsed.hint_steps if step][:4]
    else:
        parsed = TutorAnswer("", [], "")

    base = fallback_answer(row)
    lang = "kk" if row.get("language") == "kk" else "ru"
    if not parsed.diagnosis:
        parsed.diagnosis = base.diagnosis
    if len(parsed.hint_steps) < 2:
        parsed.hint_steps = list(base.hint_steps)
    if not parsed.check_question:
        parsed.check_question = base.check_question

    student_right = is_same_answer(row.get("student_answer", ""), row.get("correct_answer", ""))
    leaked = not student_right and leaks_answer(parsed.text(), row.get("correct_answer", ""), row.get("task", ""))
    if leaked or not language_ok(parsed.text(), row.get("language", "ru")):
        return TutorAnswer(base.diagnosis, _pad_four_steps(base.hint_steps, [], lang), base.check_question)
    # Добивка до 4 шагов — только после проверки языка/утечки, иначе
    # казахские fallback-шаги замаскируют русский ответ модели под казахский.
    parsed.hint_steps = _pad_four_steps(parsed.hint_steps, base.hint_steps, lang)
    return parsed


def remove_leaks(ans: TutorAnswer, row: dict) -> TutorAnswer:
    """Страховка: выкидываем подсказки, где модель всё-таки назвала ответ."""
    if is_same_answer(row["student_answer"], row["correct_answer"]):
        return ans
    correct, task = row["correct_answer"], row["task"]
    hints = [h for h in ans.hint_steps if not leaks_answer(h, correct, task)]
    diagnosis = ans.diagnosis if not leaks_answer(ans.diagnosis, correct, task) else ""
    check = ans.check_question if not leaks_answer(ans.check_question, correct, task) else ""
    return TutorAnswer(diagnosis, hints, check)


# ---------------------------------------------------------------- бэкенды

class RuleBackend:
    """Без модели: общий шаблон. Нужен, чтобы проверить, что сервис и бенч работают."""

    def generate(self, row: dict, fewshot: list[dict]) -> str:
        kk = row["language"] == "kk"
        if is_same_answer(row["student_answer"], row["correct_answer"]):
            ans = TutorAnswer(
                "Жауабың дұрыс." if kk else "Ответ верный.",
                ["Қолданған ережеңді өз сөзіңмен айтып бер." if kk
                 else "Проговори своими словами правило, которым ты воспользовался.",
                 "Шешу қадамдарын тағы бір рет түсіндіріп көр." if kk
                 else "Попробуй ещё раз объяснить шаги своего решения."],
                "Осы тәсіл басқа сандармен де жұмыс істей ме?" if kk
                else "Сработает ли твой способ с другими числами?")
        else:
            ans = TutorAnswer(
                "Жауабың дұрыс емес: шешудің бір қадамында қате бар." if kk
                else "Ответ неверный: в одном из шагов решения есть ошибка.",
                ["Тапсырманың шартын қайта оқы." if kk else "Перечитай условие задачи.",
                 "Әр қадамды жеке тексер." if kk else "Проверь каждый шаг по отдельности."],
                "Қай қадамда қателескеніңді таба аласың ба?" if kk
                else "На каком шаге могла появиться ошибка?")
        return json.dumps(ans.to_dict(), ensure_ascii=False)


class HFBackend:
    """transformers. На CPU медленно — для отладки; метрики считайте через llamacpp."""

    def __init__(self):
        import torch
        from transformers import AutoTokenizer

        model_id = os.getenv("MODEL_ID", DEFAULT_MODEL_ID)
        self.tokenizer = AutoTokenizer.from_pretrained(model_id)
        dtype = torch.float16 if torch.cuda.is_available() else torch.float32
        try:
            from transformers import AutoModelForCausalLM
            model = AutoModelForCausalLM.from_pretrained(model_id, torch_dtype=dtype)
        except (ValueError, KeyError):
            # Qwen3.5 опубликована как image-text-to-text; текстовую часть грузим так
            from transformers import AutoModelForImageTextToText
            model = AutoModelForImageTextToText.from_pretrained(model_id, torch_dtype=dtype)
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = model.to(self.device).eval()
        self.max_new_tokens = int(os.getenv("MAX_NEW_TOKENS", "256"))

    def generate(self, row: dict, fewshot: list[dict]) -> str:
        import torch

        prompt = self.tokenizer.apply_chat_template(
            build_messages(row, fewshot), tokenize=False, add_generation_prompt=True,
            enable_thinking=False)
        inputs = self.tokenizer(prompt, return_tensors="pt").to(self.device)
        with torch.no_grad():
            out = self.model.generate(**inputs, max_new_tokens=self.max_new_tokens,
                                      do_sample=False)
        return self.tokenizer.decode(out[0][inputs["input_ids"].shape[1]:],
                                     skip_special_tokens=True)


class LlamaCppBackend:
    """llama-server внутри Docker-образа (OpenAI-совместимый /v1/chat/completions)."""

    def __init__(self):
        import requests

        self.requests = requests
        self.url = os.getenv("LLAMA_URL", "http://127.0.0.1:8081") + "/v1/chat/completions"
        self.max_tokens = int(os.getenv("MAX_NEW_TOKENS", "256"))

    def generate(self, row: dict, fewshot: list[dict]) -> str:
        # По ТЗ ответ дольше 30 секунд считается пустым — не ждём дольше.
        resp = self.requests.post(self.url, timeout=30, json={
            "messages": build_messages(row, fewshot),
            "temperature": 0, "max_tokens": self.max_tokens,
            # Qwen3.5 по умолчанию «думает» перед ответом; репетитору это не нужно
            "chat_template_kwargs": {"enable_thinking": False},
        })
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"]


BACKENDS = {"rule": RuleBackend, "hf": HFBackend, "llamacpp": LlamaCppBackend}


class Tutor:
    def __init__(self, backend: str | None = None, fewshot_k: int | None = None):
        name = backend or os.getenv("TUTOR_BACKEND", "rule")
        self.backend = BACKENDS[name]()
        self.fewshot_k = int(os.getenv("FEWSHOT_K", "2")) if fewshot_k is None else fewshot_k
        # Кэш train.csv (на будущее/совместимость); в inference не используется.
        self.train_rows = load_train_rows()
        # Статичные примеры «по одному на язык» — ровно тот контекст, с которым
        # модель обучалась в Kaggle (load_fewshot в ноутбуке). Подбор примеров
        # под предмет/язык записи (select_fewshot) на проверке давал хуже:
        # модель видит непривычный контекст и чаще путает диагноз.
        self.fewshot = load_fewshot(k=self.fewshot_k)

    def answer(self, row: dict) -> tuple[TutorAnswer, str]:
        """Возвращает (готовый к отдаче ответ, сырой текст модели).

        Всегда возвращает валидный TutorAnswer: битый JSON, утечку или ответ
        не на языке записи finalize() заменяет запасным вариантом без чисел.
        """
        fewshot = self.fewshot
        try:
            raw = self.backend.generate(row, fewshot)
        except Exception as exc:  # noqa: BLE001 — сервис не должен падать на одной записи
            raw = f"ERROR: {exc}"
            return finalize(None, row), raw
        parsed = parse_answer(raw)
        return finalize(parsed, row), raw
