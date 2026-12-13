---
title: "MasterMorse"
order: 1
floor: 3                  # the HQ floor where this project lives
redirect_from: /projects/01-mastermorse/
summary: "A desktop app that makes learning Morse code accessible, with a guidebook, an alphabet reference and a scored quiz. Built in 12 hours at HackDécouverte 2026."
role: "Hackathon, team of 4. I was the only experienced programmer and served as team leader and lead developer."
stack: "C# · .NET 10 · WPF · MVP architecture"
year: "2026"
tags: [Hackathon, C#, WPF, MVP, AI-assisted]
repo: "MasterMorse"
youtube: ""
image: ""
---

## What it is

Have you ever wanted to learn Morse code but found most resources dry or hard to follow? MasterMorse is a Windows app for beginners. It doesn't just translate: it teaches you how Morse is written and read, then tests what you've learned.

- **Guidebook:** lessons on dots and dashes, letter and number patterns, and Morse timing, followed by a practice question. Wrong answers can be retried.
- **Morse reference:** the full alphabet, plus common general and medical abbreviations.
- **Quiz:** ten random multiple-choice questions per session (+10 for a right answer, −2 for a wrong one), with a final score and average.
- **In progress:** a translator with audio playback, and a 1v1 Morse duel mode. Both are coded but not yet connected to the navigation.

## Why I built it

I built it at **HackDécouverte 2026**, a 12-hour hackathon. We competed as a team of four, but I was the only experienced programmer, so I built most of the app myself and stepped up as team leader.

## How I built it

With 12 hours and one programmer, I treated AI as a team I had to manage, not as an autopilot:

1. I wrote detailed requirements for every feature.
2. One AI turned those requirements into a precise implementation prompt.
3. A second AI wrote code from that prompt, under heavy supervision. I reviewed every change and steered the structure.

The result is cleanly organised for a 12-hour build. It uses a **Model-View-Presenter** structure: a shared `ModelLibrary` (Morse alphabet, translator, signal builder, trivia engine, duel rules), a `PresenterLibrary` with one presenter per feature, and thin WPF views. A shared navigation bar keeps each feature's window alive, so your progress isn't lost when you switch screens.

## What I learned

Prompt engineering is real engineering. The quality of the output depended almost entirely on how clearly I could specify what I wanted and how carefully I checked what came back.
