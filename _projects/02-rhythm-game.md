---
title: "Rhythm Rivals"
order: 2
floor: 4                  # the HQ floor where this project lives
redirect_from: /projects/02-rhythm-game/
summary: "A Guitar Hero–style rhythm game for the browser: play community-made charts to 8-bit covers, survive a Boss Rush, or race a friend online. My favourite project so far."
role: "Game Programming final project, built with one classmate. I built song import and syncing, song select, leaderboards, the health and progress bars, collections, Boss Rush and online multiplayer."
stack: "JavaScript (ES modules) · HTML5 Canvas · Node.js · WebSockets · node:test · Biome"
year: "2026"
tags: [Game dev, JavaScript, Canvas, Multiplayer, Audio sync, Teamwork, AI-assisted]
repo: "RythmRivalsContd"
youtube: ""
image: ""
---

## What it is

Notes scroll down a highway, and you hit them with your keyboard in time with the music. Songs are 8-bit covers (including tracks by the band Good Kid), and the note charts use the `.chart` format the Clone Hero community uses, so new songs can be added without writing code.

- **Singleplayer:** pick a song and difficulty from a carousel. Hold notes, optional bonus notes and a health bar keep each run interesting.
- **Boss Rush:** three shuffled songs in a row, with score carried across them. A boss shows up in the final song and throws notes you have to counter.
- **Online multiplayer:** one player makes a room, the other joins with a six-character code, and both play the same song at the same moment while watching each other's score.
- **Leaderboards:** high scores are saved per song and difficulty.

## Why it matters to me

I want to build things that make people's day better, and sometimes that just means giving them something fun to play. This project sits closest to that goal, which is why it's my favourite.

## How it works

- **Timing:** a `Conductor` tracks song time, and each note stores the moment it should be hit, so the notes stay in sync with the music instead of the frame rate. Each song also has its own audio offset, positive or negative, to line its chart up with its 8-bit recording.
- **Lanes:** the highway reads the highest lane in the selected chart and only draws the lanes it needs, up to eight.
- **Holds and bonus notes:** hold notes are split into timed sustain pieces, so a short slip doesn't ruin a whole hold. Optional bonus notes are generated in code, only in gaps safely away from the required notes.
- **Multiplayer:** a Node.js server handles WebSocket rooms and schedules a shared start time. Each player's game judges notes and plays audio on its own device, and stats are relayed about twice a second.
- **Quality:** around 30 automated test files cover chart parsing, note judging, pausing, the boss battle and the multiplayer server, and Biome checks run in CI.

## My part

I built the song import pipeline and audio syncing, procedural lanes, the song select screen with its tweened carousel, the pause screen and volume control, leaderboards, the health and progress bars, song collections, Boss Rush, and the online multiplayer mode. My devlog in the repo walks through each feature with its commits.

## How I used AI

I used Copilot heavily, but on a short leash: I decided what each feature should do and how it should work, then directed the AI to implement it and write tests. For example, I designed the procedural lanes after porting an eight-lane song, and worked out the per-song audio offsets myself when charts and songs drifted out of sync.

## What I learned

Keeping audio and charts in sync is harder than it looks: every recording needs its own offset. I also learned to check what the browser allows before committing to a design. Saving high scores to a JSON file ran into browser permission limits, so I moved them to browser storage instead.
