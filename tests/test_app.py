import pytest
import app as server
import assistant

CASES = {"When are the final exams?": "exams", "How do I renew my visa?": "visa", "How do I drop a course?": "adddrop",
         "Library opening hours": "library", "متى العطلة؟": "break", "كيف بسجل على التدريب؟": "intern",
         "متى الامتحانات النهائية": "exams", "بدي جدد الفيزا": "visa", "where is the computer lab": "lab",
         "my subject is not showing in eBwise": "ebwise", "I lost my ID card": "idcard", "hostel contact": "hostel",
         "how to get a verification letter for the bank": "letter", "وين السكن": "hostel"}


@pytest.mark.parametrize("question,expected", CASES.items())
def test_finds_the_right_topic(question, expected):
    assert assistant.search(question)[0]["id"] == expected


MORE = {"how to reset my password": "password", "نسيت كلمة المرور": "password", "Can I work part time on a student visa?": "parttime",
        "what is the attendance requirement": "attendance", "بنحرم اذا غبت؟": "attendance", "how much are the tuition fees": "fees",
        "كم القسط": "fees", "scholarship for international students": "scholarship", "كيف ادفع الرسوم": "pay",
        "I am financially barred": "barring", "can I get a refund": "refund", "I missed my final exam because I was sick": "missed",
        "supplementary exam fee": "resit", "how many times can I repeat a course": "repeat", "what is the pass mark": "grading",
        "probation cgpa": "probation", "defer a trimester": "leave", "how to connect to wifi": "wifi", "ielts requirement": "english",
        "how do I apply to MMU": "apply", "clubs at MMU": "clubs", "I need counselling": "counselling", "graduation requirements": "graduation",
        "how to choose FYP supervisor": "fyp", "بدي منحة": "scholarship", "airport pickup": "arrival", "master degree": "postgrad",
        "كيف بسحب مادة": "adddrop", "deadline to withdraw from a course": "withdraw"}


@pytest.mark.parametrize("question,expected", MORE.items())
def test_wider_topics(question, expected):
    assert assistant.search(question)[0]["id"] == expected


@pytest.mark.parametrize("question", ["What is the weather in Tokyo?", "who won the world cup", "شو رأيك بالطبخ",
                                      "Where can I park my car?", "متى يبلش الترم الجاي"])
def test_admits_when_it_does_not_know(question, monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    result = assistant.ask(question)
    assert result["found"] is False and "site%3Ammu.edu.my" in result["sources"][0]["url"]


def test_topic_buttons_open_their_own_entry():
    for group in assistant.topics():
        for item in group["items"]:
            assert assistant.ask(item["title"], item["id"])["title"] == item["title"]


def test_every_entry_has_a_source():
    assert all(e["source"].startswith("https://") and ("mmu.edu.my" in e["source"] or e["note"] == "Not an official source.") for e in assistant.KB["entries"])


def test_validation():
    client = server.app.test_client()
    assert client.post("/api/ask", json={"question": " "}).status_code == 400
    assert client.post("/api/ask", json=[1]).status_code == 400


def test_sensitive_input_is_not_processed():
    import assistant
    for text in ["my id is 1221301234", "password: hunter2", "كلمة السر هي abc123"]:
        assert assistant.ask(text).get("sensitive"), text
    assert not assistant.ask("I forgot my password").get("sensitive")
