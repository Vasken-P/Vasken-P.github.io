---
title: "Home Calendar (WPF)"
order: 3
floor: 4                  # the HQ floor where this project lives
redirect_from: /projects/03-calendar-app/
summary: "A desktop calendar app for adding, organizing and filtering events by category and month, built on a provided calendar API."
role: "Application Development 1 team project. I finished it after both teammates left."
stack: "C# · .NET 8 · WPF · SQLite · MVP architecture · unit tests · GitHub Actions"
year: "2026"
tags: [C#, WPF, MVP, SQLite, Team project]
repo: "AppDevMilestone6DRV"
youtube: ""
image: ""
---

## What it is

A Windows desktop calendar. Users open or create a calendar file, add categories and events, and browse their data in a table that can be filtered by category, by month, or by both.

## Why I built it

It's the term project from my **Application Development 1** course: converting a provided calendar API (the `HomeCalendar` library) into a full WPF application, milestone by milestone. We planned the work as user stories with acceptance criteria and story points.

## How it works

- **Model-View-Presenter:** a `Presenter` class holds all the logic (adding and removing categories and events, filtering by date range and category, saving, and closing safely). The WPF windows only display data and pass user actions through a `ViewInterface`.
- **Testable by design:** because the presenter only talks to an interface, a separate `TestThePresenter` project drives it with a fake view and a test database.
- **Safe exits:** the app warns about unsaved changes before it closes.
- A GitHub Actions workflow builds the project automatically.

## Why I value it

Development was rocky, and both of my teammates left the course before the end. I kept going alone and delivered most of the submission criteria, on a slightly reduced scope. It still has bugs, but I'm proud of this project because I finished it.
