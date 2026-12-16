"""Optional offline phoneme draft for new English lines. No eSpeak audio is used."""

from pathlib import Path
import ctypes as c
import re
from functools import lru_cache


@lru_cache(maxsize=1)
def engine():
    import espeakng_loader as paths

    e = c.CDLL(str(paths.get_library_path()))
    e.espeak_Initialize.argtypes = [c.c_int, c.c_int, c.c_char_p, c.c_int]
    e.espeak_SetVoiceByName.argtypes = [c.c_char_p]
    e.espeak_TextToPhonemes.argtypes = [c.POINTER(c.c_void_p), c.c_int, c.c_int]
    e.espeak_TextToPhonemes.restype = c.c_char_p
    data = Path(paths.get_data_path()).parent
    if e.espeak_Initialize(2, 0, str(data).encode(), 0x8000) <= 0:
        raise RuntimeError("eSpeak could not load its dictionary")
    return e


def phones(line, legacy=True):
    e = engine()
    if e.espeak_SetVoiceByName(
        b"en-us"
        if (legacy and line["speaker"] == "Astronaut") or line.get("accent") == "en-us"
        else b"en"
    ):
        raise RuntimeError("No English dictionary")
    result = []
    for word in line["text"].split():
        m = re.fullmatch(r"(.+?)([,.!?;:]*)", word)
        raw = (m[1].replace("BOXABL", "boxable") if legacy else m[1]).encode("utf8")
        ptr = c.cast(c.c_char_p(raw), c.c_void_p)
        ph = e.espeak_TextToPhonemes(c.byref(ptr), 1, 2).decode().strip()
        for a, b in [
            ("aɪ", "I"),
            ("aʊ", "W"),
            ("oʊ", "O"),
            ("əʊ", "Q"),
            ("eɪ", "A"),
            ("ɔɪ", "Y"),
            ("tʃ", "ʧ"),
            ("dʒ", "ʤ"),
            ("ɜː", "ɜ"),
            ("ɐ", "ə"),
            ("ː", ""),
            ("ɫ", "l"),
            ("\u200d", ""),
        ]:
            ph = ph.replace(a, b)
        if m[1].lower() == "a" and not m[2]:
            ph = "ə"
        result.append(ph + m[2])
    return " ".join(result)
