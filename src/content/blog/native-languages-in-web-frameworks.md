---
title: Native languages in web frameworks
description: Next.js and Laravel both started running Go. What changed, and why I'm learning it now.
pubDate: 2026-12-24
tags: [web]
draft: false
---

On December 1, Laravel released a beta of [Laravel Rust](https://laravel.com/blog/introducing-laravel-for-rust). The next day it released [Laravel Go](https://laravel.com/blog/introducing-laravel-for-go), and on the same day Next.js 16.5 shipped with [experimental support for route handlers written in Go](https://nextjs.org/blog/native-languages-in-nextjs). Two frameworks that most people know for PHP and JavaScript now let you write part of the backend in a compiled language.

I'd been wanting to learn Go for a while, and this news got me started. The question I asked myself is: why all this sudden excitement?

## What Next.js shipped

Next.js 16.5 adds two files to the App Router. `route.go` is a route handler written in Go, and `proxy.go` is the Go version of `proxy.ts`. You enable `route.go` with `experimental.goRoutes: true` in `next.config.ts`. You need Go 1.24 or newer on your `PATH`, and you need Turbopack, because Webpack isn't supported.

A `route.go` file has top-level functions named after HTTP methods, with the standard library's handler signature. For `app/posts/[id]/route.go`:

```go
func GET(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	w.Write([]byte("post " + id))
}
```

The TypeScript version of the same route:

```ts
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return new Response(`post ${id}`);
}
```

If you've written a Go HTTP server, you already know the Go one: it's a plain `net/http` handler, and the dynamic segment comes from `r.PathValue`. `next build` compiles every `route.go` into a single executable, so the server doesn't need Go installed to run it.

There's also a new server. With `next start --experimental-new-server`, a Go process owns the public port and calls your `route.go` handlers directly, while Node.js still renders React and runs the TypeScript routes. The Next.js team plans to move all of `next start` to Go.

## What Laravel shipped

Laravel Rust is built on Axum and Tokio, and the post says it's near feature parity with Laravel PHP and 18 times faster in Laravel's internal benchmarks. Laravel Go is built directly on `net/http` and goroutines, without a third-party web framework, and covers routing, middleware, sessions, auth, models, queues, workflows, mail and Inertia. Its post promises "an order-of-magnitude jump in performance over Laravel PHP", but doesn't give numbers.

Two details from the Go version stood out to me. Validation is typed: a form defines a `Rules()` method and refers to its fields by pointer, like `&f.Title`, so the rules point at real struct fields and a typo won't compile. Relations on models are struct tags (`model:"belongs_to"`, `model:"has_many"`), and in tests a query with an unknown column or relation name panics.

You create a project with `laravel new example-app --go` and deploy it as a compiled binary. If you'd rather watch than read, [PHP to Go in 24 Minutes](https://www.youtube.com/watch?v=QfH4hEvviU0) is a Laravel Go tutorial.

## Next.js and Laravel take opposite approaches

Next.js keeps your app in TypeScript and lets you move to Go one route at a time. You can rewrite the API route that burns the most CPU and leave the rest alone. The limits come from that choice: React rendering and Server Actions stay on Node.js, and Go routes always run dynamically, so ISR, `generateStaticParams` and `output: 'export'` don't work with them. It's behind an experimental flag, with Rust planned next.

Laravel rewrote the whole framework, twice. Laravel Go and Laravel Rust are separate frameworks, and you pick the language when you run `laravel new`. An existing PHP app doesn't gain Go routes, so moving to Laravel Go means porting it. In exchange, no PHP is left in the request path.

## PHP and TypeScript compared to Go and Rust

PHP and TypeScript need a runtime on the server. A classic Laravel app runs under PHP-FPM, which boots the framework for every request and throws it away at the end. Node.js runs JavaScript on one main thread with an event loop, so waiting on a database is cheap, but a CPU-heavy request blocks everything queued behind it.

Go and Rust compile to a native binary: you copy one file to the server, with no `node_modules` or `vendor` folder. Go runs each request in a goroutine and spreads them across every CPU core, and it has a garbage collector. Rust has no garbage collector and does async through Tokio, and it's harder to learn. Laravel's Go post describes the trade between the two: Go "trades a bit of the 'magic' syntax, macros, and raw top-end speed (barely!) for very similar real-world speed and throughput", with "super fast compile times, much less disk space usage."

Types change too. TypeScript's types disappear at runtime, so a request body with the wrong shape is only caught if you validate it yourself, and PHP checks types while the code runs. Go and Rust refuse to compile type errors. Laravel Rust pushes this furthest: every input struct has to declare who's allowed to submit it (`anyone`, `authenticated` or `authorize`) or it won't compile. Since I'm still learning, Go is the one I can read without looking things up.

## Why native languages now

Laravel's case is speed: 18 times faster for Rust, "an order-of-magnitude jump" for Go. Next.js shows CPU numbers. In a production workload measured across 200 requests, `route.ts` used 23.4 seconds of cumulative active CPU and `route.go` used 4.5 seconds, 81% less. In early benchmarks, the Go server calling `route.go` directly raised throughput from 5,956 to 25,818 requests per second. These are the vendors' numbers on their own workloads, and I haven't reproduced them.

The main argument in the Next.js post is about coding agents. On Vercel, deployments driven by agents grew from 3% at the start of 2026 to 60% by November. Moving a slow path to a native language used to mean running a second service, keeping a separate build pipeline and switching between languages, and the post says agentic coding "has changed that equation". If an agent writes the Go, switching languages costs you less, and `route.go` keeps it in the same app and the same `next build`. I'd add that Go is easy to read, which helps when you're reviewing code you didn't type yourself.

## Where I am with Go

I've been learning Go for web development. I started with the basics, like how it handles types and structs, then moved on to web libraries such as `net/http`. I'm enjoying it, and it's fun to write. Once Go support in Next.js and Laravel is stable, I plan to use it in my own projects.
