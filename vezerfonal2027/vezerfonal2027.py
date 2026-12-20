#!/usr/bin/env python3
"""Vezérfonal 2027 – bibliaolvasó naptár asztali alkalmazás (Linux, Tkinter)."""
import calendar
import datetime as dt
import json
import os
import sys
import tkinter as tk
from tkinter import font as tkfont

APP_TITLE = "Vezérfonal 2027"
HERE = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(HERE, "vezerfonal_data.json")

HONAPOK = ["január", "február", "március", "április", "május", "június", "július",
           "augusztus", "szeptember", "október", "november", "december"]
NAPOK = ["hétfő", "kedd", "szerda", "csütörtök", "péntek", "szombat", "vasárnap"]
NAP_ROVID = ["H", "K", "Sze", "Cs", "P", "Szo", "V"]

# Színek
BG = "#f7f3ea"
PANEL = "#fffdf8"
ACCENT = "#7a4b2a"
ACCENT_LIGHT = "#e9dcc8"
TEXT = "#2b2118"
MUTED = "#8a7d70"
SUNDAY = "#b3261e"
TODAY_BG = "#f3c98b"
SEL_BG = "#7a4b2a"
HOLIDAY_DOT = "#b3261e"


def load_data():
    with open(DATA_FILE, encoding="utf-8") as f:
        raw = json.load(f)["napok"]
    return {dt.date.fromisoformat(k): v for k, v in raw.items()}


def hu_date(d):
    return f"{d.year}. {HONAPOK[d.month - 1]} {d.day}., {NAPOK[d.weekday()]}"


class App(tk.Tk):
    def __init__(self, data, start=None):
        super().__init__(className="vezerfonal2027")
        self.data = data
        self.first = min(data)
        self.last = max(data)
        self.title(APP_TITLE)
        self.configure(bg=BG)
        self.geometry("1040x720")
        self.minsize(820, 540)
        icon = os.path.join(HERE, "vezerfonal2027.png")
        if os.path.exists(icon):
            try:
                self.iconphoto(True, tk.PhotoImage(file=icon))
            except tk.TclError:
                pass

        base = tkfont.nametofont("TkDefaultFont").actual("family")
        self.f_title = tkfont.Font(family=base, size=20, weight="bold")
        self.f_month = tkfont.Font(family=base, size=14, weight="bold")
        self.f_day = tkfont.Font(family=base, size=12)
        self.f_dayb = tkfont.Font(family=base, size=12, weight="bold")
        self.f_small = tkfont.Font(family=base, size=10)

        today = start or dt.date.today()
        self.today = today
        if today in data:
            self.selected = today
        else:
            self.selected = self.first if today < self.first else self.last
        self.view_year, self.view_month = self.selected.year, self.selected.month

        self._build()
        self.render_calendar()
        self.show_day(self.selected)

        self.bind("<Left>", lambda e: self.step(-1))
        self.bind("<Right>", lambda e: self.step(1))
        self.bind("<Up>", lambda e: self.step(-7))
        self.bind("<Down>", lambda e: self.step(7))
        self.bind("<Prior>", lambda e: self.change_month(-1))
        self.bind("<Next>", lambda e: self.change_month(1))
        self.bind("<Home>", lambda e: self.go_today())

    # ---------- felület ----------
    def _build(self):
        header = tk.Frame(self, bg=ACCENT)
        header.pack(fill="x")
        tk.Label(header, text=APP_TITLE, font=self.f_title, bg=ACCENT, fg="white",
                 padx=18, pady=10).pack(side="left")
        tk.Label(header, text="Bibliaolvasó naptár", font=self.f_small, bg=ACCENT,
                 fg=ACCENT_LIGHT).pack(side="left", pady=(10, 0))

        body = tk.Frame(self, bg=BG)
        body.pack(fill="both", expand=True, padx=14, pady=14)

        # Naptár
        left = tk.Frame(body, bg=PANEL, highlightthickness=1, highlightbackground=ACCENT_LIGHT)
        left.pack(side="left", fill="y", padx=(0, 14))

        nav = tk.Frame(left, bg=PANEL)
        nav.pack(fill="x", padx=10, pady=(10, 4))
        self.btn_prev = self._navbtn(nav, "◀", lambda: self.change_month(-1))
        self.btn_prev.pack(side="left")
        self.lbl_month = tk.Label(nav, font=self.f_month, bg=PANEL, fg=TEXT, width=16)
        self.lbl_month.pack(side="left", expand=True)
        self.btn_next = self._navbtn(nav, "▶", lambda: self.change_month(1))
        self.btn_next.pack(side="right")

        self.grid_frame = tk.Frame(left, bg=PANEL)
        self.grid_frame.pack(padx=10, pady=4)
        for c, name in enumerate(NAP_ROVID):
            tk.Label(self.grid_frame, text=name, font=self.f_small, bg=PANEL,
                     fg=SUNDAY if c == 6 else MUTED, width=4).grid(row=0, column=c, pady=(0, 4))
        self.cells = []
        for r in range(6):
            row = []
            for c in range(7):
                lbl = tk.Label(self.grid_frame, font=self.f_day, width=4, height=2,
                               bg=PANEL, cursor="hand2")
                lbl.grid(row=r + 1, column=c, padx=1, pady=1)
                lbl.bind("<Button-1>", self._on_cell)
                row.append(lbl)
            self.cells.append(row)

        bottom = tk.Frame(left, bg=PANEL)
        bottom.pack(fill="x", padx=10, pady=(6, 10))
        self._navbtn(bottom, "Ma", self.go_today, width=6).pack(side="left")
        self._navbtn(bottom, "◀ Előző nap", lambda: self.step(-1), width=10).pack(side="left", padx=4)
        self._navbtn(bottom, "Következő nap ▶", lambda: self.step(1), width=14).pack(side="left")

        legend = tk.Frame(left, bg=PANEL)
        legend.pack(fill="x", padx=12, pady=(0, 10))
        tk.Label(legend, text="■", fg=TODAY_BG, bg=PANEL).pack(side="left")
        tk.Label(legend, text="mai nap   ", font=self.f_small, fg=MUTED, bg=PANEL).pack(side="left")
        tk.Label(legend, text="•", fg=TEXT, bg=PANEL, font=self.f_dayb).pack(side="left")
        tk.Label(legend, text="ünnep / külön imaóra", font=self.f_small, fg=MUTED, bg=PANEL).pack(side="left")
        tk.Label(left, text="Billentyűk: ← → nap, ↑ ↓ hét, PgUp/PgDn hónap, Home: ma",
                 font=self.f_small, fg=MUTED, bg=PANEL, wraplength=300,
                 justify="left").pack(anchor="w", padx=12, pady=(0, 10))

        # Részletek
        right = tk.Frame(body, bg=PANEL, highlightthickness=1, highlightbackground=ACCENT_LIGHT)
        right.pack(side="left", fill="both", expand=True)
        sb = tk.Scrollbar(right)
        sb.pack(side="right", fill="y")
        self.txt = tk.Text(right, wrap="word", bg=PANEL, fg=TEXT, relief="flat",
                           padx=22, pady=16, yscrollcommand=sb.set, cursor="arrow",
                           font=self.f_day, spacing1=2, spacing3=2)
        self.txt.pack(fill="both", expand=True)
        sb.config(command=self.txt.yview)
        fam = self.f_day.actual("family")
        t = self.txt
        t.tag_configure("date", font=(fam, 18, "bold"), foreground=ACCENT, spacing3=4)
        t.tag_configure("holiday", font=(fam, 13, "bold"), foreground=SUNDAY, spacing3=6)
        t.tag_configure("info", font=(fam, 11, "italic"), foreground=MUTED, spacing3=6)
        t.tag_configure("section", font=(fam, 11, "bold"), foreground=MUTED, spacing1=14)
        t.tag_configure("ref", font=(fam, 15, "bold"), foreground=TEXT, spacing1=2)
        t.tag_configure("title", font=(fam, 14), foreground=TEXT, lmargin1=0, spacing3=4)
        t.tag_configure("golden", font=(fam, 13, "bold"), foreground="#9a6a00")
        t.tag_configure("sep", font=(fam, 4))
        t.tag_configure("week", font=(fam, 10), foreground=MUTED)

    def _navbtn(self, parent, text, cmd, width=3):
        return tk.Button(parent, text=text, command=cmd, width=width, bg=ACCENT_LIGHT, fg=TEXT,
                         activebackground=TODAY_BG, relief="flat", font=self.f_small,
                         cursor="hand2", bd=0, padx=4, pady=3)

    # ---------- naptár ----------
    def render_calendar(self):
        y, m = self.view_year, self.view_month
        self.lbl_month.config(text=f"{y}. {HONAPOK[m - 1]}")
        weeks = calendar.Calendar(firstweekday=0).monthdatescalendar(y, m)
        while len(weeks) < 6:
            weeks.append([d + dt.timedelta(days=7) for d in weeks[-1]])
        for r, week in enumerate(weeks):
            for c, d in enumerate(week):
                cell = self.cells[r][c]
                cell.date = d
                has = d in self.data
                in_month = d.month == m
                entry = self.data.get(d, {})
                special = "unnep" in entry or "kulon_imaora" in entry
                txt = f"{d.day}" + ("•" if special and has else "")
                fg = SUNDAY if c == 6 else TEXT
                if not in_month:
                    fg = "#cfc6bb"
                elif not has:
                    fg = "#b9ada0"
                bg = PANEL
                font = self.f_day
                if d == self.today:
                    bg = TODAY_BG
                    font = self.f_dayb
                if d == self.selected:
                    bg, fg, font = SEL_BG, "white", self.f_dayb
                cell.config(text=txt, fg=fg, bg=bg, font=font,
                            cursor="hand2" if has else "arrow")
        self.btn_prev.config(state="normal" if (y, m) > (self.first.year, self.first.month) else "disabled")
        self.btn_next.config(state="normal" if (y, m) < (self.last.year, self.last.month) else "disabled")

    def _on_cell(self, event):
        d = getattr(event.widget, "date", None)
        if d in self.data:
            self.select(d)

    def change_month(self, delta):
        m = self.view_month - 1 + delta
        y = self.view_year + m // 12
        m = m % 12 + 1
        if (self.first.year, self.first.month) <= (y, m) <= (self.last.year, self.last.month):
            self.view_year, self.view_month = y, m
            self.render_calendar()

    def select(self, d):
        self.selected = d
        self.view_year, self.view_month = d.year, d.month
        self.render_calendar()
        self.show_day(d)

    def step(self, days):
        d = self.selected + dt.timedelta(days=days)
        if d in self.data:
            self.select(d)

    def go_today(self):
        if self.today in self.data:
            self.select(self.today)
        else:
            self.select(self.first if self.today < self.first else self.last)

    # ---------- napi igék ----------
    def show_day(self, d):
        e = self.data[d]
        t = self.txt
        t.config(state="normal")
        t.delete("1.0", "end")
        t.insert("end", hu_date(d) + "\n", "date")
        t.insert("end", f"{e['het']}. hét\n", "week")
        if d != self.today and d == self.selected and self.today not in self.data \
                and d in (self.first, self.last):
            t.insert("end", f"A mai naphoz ({hu_date(self.today)}) nincs ige a Vezérfonal 2027-ben; "
                            "a legközelebbi nap látható.\n", "info")
        if "unnep" in e:
            t.insert("end", e["unnep"] + "\n", "holiday")

        self._ige(t, "REGGELI IGE", e.get("reggel"))
        self._ige(t, "ESTI IGE", e.get("este"))

        for im in e.get("kulon_imaora", []):
            t.insert("end", "IMAÓRA\n", "section")
            t.insert("end", im["szoveg"] + "\n", "title")
            if im["ige"]:
                t.insert("end", im["ige"] + "\n", "ref")

        if "imaora" in e:
            im = e["imaora"]
            t.insert("end", "IMAÓRA (a hét imaórája)\n", "section")
            t.insert("end", im["szoveg"] + "\n", "title")
            if im["ige"]:
                t.insert("end", im["ige"] + "\n", "ref")
        if "bibliaora" in e:
            b = e["bibliaora"]
            t.insert("end", "BIBLIAÓRA\n", "section")
            t.insert("end", b["cim"] + "\n", "title")
            t.insert("end", b["ige"] + "\n", "ref")
            if b.get("aranymondas"):
                t.insert("end", "Aranymondás: ", "section")
                t.insert("end", b["aranymondas"] + "\n", "golden")
        t.config(state="disabled")

    @staticmethod
    def _ige(t, label, item):
        if not item:
            return
        t.insert("end", label + "\n", "section")
        t.insert("end", item["ige"] + "\n", "ref")
        t.insert("end", item["cim"] + "\n", "title")


def main():
    start = None
    if len(sys.argv) > 1:  # pl. tesztelésre: vezerfonal2027.py 2027-03-28
        start = dt.date.fromisoformat(sys.argv[1])
    App(load_data(), start).mainloop()


if __name__ == "__main__":
    main()
