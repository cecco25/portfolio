---
title: Software design is never done
description: Thoughts and reflections from A Philosophy of Software Design.
pubDate: 2026-12-30
tags: [software-design, books, ai]
draft: false
---

_A Philosophy of Software Design_ is a short book by John Ousterhout, a Stanford professor who built it out of his course on software design. It's about one problem, complexity, which he defines as "anything related to the structure of a software system that makes it hard to understand and modify the system."

In the first chapter he writes that "software design is never done", and that the initial design "is almost never the best one; experience inevitably shows better ways to do things." I was in exactly this situation in the years before I read it. I'd keep working on a project, decide it was perfect, and then find more things to improve.

## Why this book, and how I read it

I found it through a suggestion on Reddit. The usual recommendation is _Clean Code_, which I haven't read. I picked this one because it's under 200 pages and seemed more current and more general: _Clean Code_ is about code, and I wanted something about design.

I took a few notes per chapter as I read. Ousterhout suggests using the book together with code reviews, because "it's easier to see design problems in someone else's code than your own."

## Three ideas that helped me

### Deep modules

A deep module does a lot behind a simple interface. Ousterhout's example is Unix file I/O: five basic system calls, with hundreds of thousands of lines of code hidden behind them. A shallow module has an interface that's complicated for the little it does.

It was cool to find classes I'd used in Java at university among his examples of what to avoid. This is how you open a file to read serialized objects from it:

```java
FileInputStream fileStream = new FileInputStream(fileName);
BufferedInputStream bufferedStream = new BufferedInputStream(fileStream);
ObjectInputStream objectStream = new ObjectInputStream(bufferedStream);
```

You create three objects and only use the last one. If you forget the `BufferedInputStream`, the code still works, but reads can be slow. Almost everyone wants buffering, so Ousterhout says it should be there by default, with a way to turn it off for the few who don't.

`String.substring` is in the book too. It throws an `IndexOutOfBoundsException` when an index falls outside the string, so you end up checking the indexes before you call it. He'd have it return whatever characters overlap the range. The method would do more, and callers would have less to handle.

When I used these classes, I took their design for granted. Now I ask what a class makes me know before I can use it.

### Strategic and tactical programming

Tactical programming means getting the feature working as fast as possible and accepting a bit of complexity each time. Strategic programming treats working code as the minimum and spends time on the design too. Ousterhout suggests 10 to 20% of total development time, in many small investments.

This gave me a better way to look at my endless improvements. Finding something to fix in a project I thought was finished is normal, and Ousterhout suggests how much time to spend on it.

### Comments

Ousterhout calls the idea that good code needs no comments "a delicious myth". A signature like `substring(start, end)` doesn't tell you whether the character at `end` is included, or what happens when `start` is greater than `end`. Without a comment you have to read the implementation, and then the method isn't hiding anything from you.

I always write comments, but I never know where to put them. Ousterhout's rule is that they should describe what isn't obvious from the code.

## Where it disagrees with Clean Code

I can't compare the two books as a whole, only a few passages.

On comments, Robert Martin writes in _Clean Code_ that "comments are always failures", because we only need them when we can't express ourselves in code. For Ousterhout, comments carry information that code can't.

On functions, Martin says the blocks inside `if` and `while` statements should be one line long, probably a function call. Ousterhout writes that "length by itself is rarely a good reason for splitting up a method". He's fine with methods of hundreds of lines if they have a simple signature and are easy to read.

From what I've read so far, I'm closer to Ousterhout: I write long methods more often than I split them up.

## The edition I'd like to read next

The first edition came out in 2018 and the [second in 2021](https://web.stanford.edu/~ouster/cgi-bin/aposd.php), both before coding agents. I'd like a new one about how to apply these rules now, when an AI can make every design decision in a project if you let it. I think the programmer has to stay in control of those decisions.

In the book, a "tactical tornado" is a programmer who produces code far faster than everyone else and leaves a mess for others to clean up. Gergely Orosz [compares AI coding tools to tactical tornadoes](https://newsletter.pragmaticengineer.com/p/the-philosophy-of-software-design) in his write-up of an interview with Ousterhout, and reports that Ousterhout thinks design matters more as these tools improve.

Based on the three ideas above, that edition would say:

- Decide the interface yourself, then let the agent write what goes behind it.
- Spend the 10 to 20% on reviewing the design of what the agent wrote, even when the tests pass.
- Write down the reasons for a decision. The next reader may be an agent, and it can't get them from the code either.

---

My next book is _Designing Data-Intensive Applications_ by Martin Kleppmann, whose [second edition](https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html), written with Chris Riccomini, came out this year. I'll take notes the same way.
