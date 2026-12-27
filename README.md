# ✦ CampusMate

**An unofficial helper that answers Multimedia University (MMU) student questions, with a source link for each answer. English and Arabic.**

Built by **Mostafa Alshikh Ali**, BCS (Hons) Artificial Intelligence student at MMU Melaka.

**[Try the live demo →](https://campusmate-vuvl.onrender.com/)** (free hosting: the first load can take about a minute)

> This is an independent student project. It is not made, endorsed or checked by Multimedia University. Always confirm important dates, fees and rules on the official pages.

![Home screen](docs/home.png)

## Features
- 48 topics: exams, visa, course registration, study rules, fees, IT accounts, campus services and student life
- A source link on each answer, plus a note when a source is old, unofficial or incomplete
- Term timeline with a countdown to study leave, final exams and the break
- Calendar export (`.ics`) with reminders one week and one day before
- Arabic and English questions
- Says "I don't know" and links to a search of MMU's sites when it has no checked answer
- No login, no student data, no question history

![Answers with sources](docs/answers.png)

| Topics | Phone |
|---|---|
| ![Topics](docs/topics.png) | <img src="docs/mobile.png" alt="Phone view" width="300"> |

## How it works
`data/kb.json` holds short summaries written from publicly available pages, each with its source. `assistant.py` scores entries by keyword relevance, with Arabic text normalisation. The interface is plain HTML, CSS and JavaScript on a small Flask server.

Optionally, set `GROQ_API_KEY` to have a language model phrase the answer using only the retrieved entries. This mode sends the question to Groq and has not yet been tested against the live API. Without a key, nothing leaves the server.

## Run it
```bash
pip install -r requirements.txt
python app.py        # http://127.0.0.1:5050
pip install pytest && pytest -q
```

## Limitations
- Information was checked on 27 December 2026 and can go out of date.
- Keyword search can miss a question or pick the wrong topic.
- Some entries rely on older documents; the answer says so.

## Licence
Code: MIT, © 2026 Mostafa Alshikh Ali. Linked pages and documents belong to their owners.
