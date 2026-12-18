<div id="top"></div>
<!--
*** Thanks for checking out the mycharacter.ai. If you have a suggestion
*** that would make this better, please fork the repo and create a pull request
*** or simply open an issue with the tag "enhancement".
*** Don't forget to give the project a star!
*** Thanks again! Now go create something AMAZING! :D
-->

<!-- PROJECT SHIELDS -->
<!--
*** I'm using markdown "reference style" links for readability.
*** Reference links are enclosed in brackets [ ] instead of parentheses ( ).
*** See the bottom of this document for the declaration of the reference variables
*** for contributors-url, forks-url, etc. This is an optional, concise syntax you may use.
*** https://www.markdownguide.org/basic-syntax/#reference-style-links
-->

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <h1 align="center">MyCharacter.AI</h1>

  <p align="center">
    MyCharacter.AI is a website that allows you to create your own character using AI.
    It will help you imagine your own character and create it. 
    Make your reading experience more enjoyable by creating your own character.
    <br />
    <a href="https://github.com/siraom15/mycharacter.ai"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://mycharacter-ai.vercel.app/">View Demo</a>
    ·
    <a href="https://github.com/siraom15/mycharacter.ai/issues">Report Bug</a>
    ·
    <a href="https://github.com/siraom15/mycharacter.ai/issues">Request Feature</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->

## About The Project

[![Product Name Screen Shot][product-screenshot]](https://mycharacter-ai.vercel.app//)
[![Product Name Screen Shot][product-screenshot-2]](https://mycharacter-ai.vercel.app//)

## Object of the website

<p align="right">(<a href="#top">back to top</a>)</p>

### Built With

- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.io/)
- [Tailwind CSS](https://tailwindcss.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [React](https://reactjs.org/)
- [SWR](https://swr.vercel.app/)
- [React Query](https://react-query.tanstack.com/)

<p align="right">(<a href="#top">back to top</a>)</p>

<!-- GETTING STARTED -->

## Getting Started

### Prerequisites

This is an example of how to list things you need to use the software and how to install them.

- npm
  ```sh
  npm install npm@latest -g
  ```

### Getting Started

1. Clone the repo

2. Install NPM packages

```sh
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

3. Setup environment `.env.local`

Copy `.env.example` to `.env.local` and fill it in. It lists every variable with a short explanation.

4. Start your site

```js
npm run dev
```

5. Build your site

```js
npm run build
npm run serve
```

<p align="right">(<a href="#top">back to top</a>)</p>

See the [open issues](https://github.com/siraom15/mycharacter.ai/issues) for a full list of proposed features (and known issues).

<p align="right">(<a href="#top">back to top</a>)</p>

<!-- API -->

## API

The web app is a client of a versioned JSON API under `/api/v1`, so other clients (a mobile app, scripts) can use the same endpoints. `GET /api/v1` lists them.

- **Auth:** the Supabase session cookie, or `Authorization: Bearer <Supabase access token>`.
- **Responses:** `{ "data": ..., "meta"?: { total, limit, offset } }` on success, `{ "error": { "code", "message", "details"? } }` on failure.
- **Images:** returned as short-lived signed URLs (`cover_url`, `avatar_url`, `image_url`).

### Character images

`POST /api/v1/characters/generate` draws a character from a description and a style (`GET /api/v1/characters/styles`). The model is picked by `IMAGE_PROVIDER`:

| `IMAGE_PROVIDER` | Model | Cost | Needs |
| --- | --- | --- | --- |
| `cloudflare` (default) | FLUX.1 [schnell] on Cloudflare Workers AI | Free daily allowance | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` |
| `replicate` | FLUX dev on Replicate (`REPLICATE_MODEL` to change) | Paid per image | `REPLICATE_API_TOKEN` |

Each user can generate `GENERATION_DAILY_LIMIT` images per rolling 24 hours (default 20); failed generations don't count. `GET /api/v1/me/usage` shows what's left. Every character keeps the style, model and seed it was made with.

A character can also be saved with only a name (`POST /api/v1/stories/:id/characters` without `generation_id`) and edited later with `PATCH /api/v1/characters/:id` (`name`, `prompt`, `note`, or `generation_id` to set or replace the picture). Characters without a picture stay out of the public gallery.

Descriptions can be written in Thai. The image models understand English, so `lib/image/prompt.ts` first turns the description into an English prompt with SEA-LION v4 on Cloudflare Workers AI (`CLOUDFLARE_TEXT_MODEL` to change). This uses the same Cloudflare account and token, also when `IMAGE_PROVIDER=replicate`. The response's `prompt_en` holds the English that was used; the original text is what gets saved.

### Languages

The site is in English and Thai. Addresses are the same in both: pages live in `app/[lang]`, and the middleware picks the version from the `mc_lang` cookie (set by the language switch), or else the browser's language. All text is in `lib/i18n/en.ts` and `lib/i18n/th.ts`; the type checker reports any key missing from the Thai file. Use `getT(params.lang)` in Server Components and `useI18n()` in Client Components.

### Database

Schema, row-level security and storage policies live in `supabase/migrations`. Apply them to your project with the Supabase CLI:

```sh
supabase link --project-ref <your-project-ref>
supabase db push
```

<p align="right">(<a href="#top">back to top</a>)</p>

<!-- CONTRIBUTING -->

## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".
Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

<p align="right">(<a href="#top">back to top</a>)</p>

<!-- LICENSE -->

## License

Distributed under the MIT License. See `LICENSE.txt` for more information.

<p align="right">(<a href="#top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->

[contributors-shield]: https://img.shields.io/github/contributors/siraom15/mycharacter.ai.svg?style=for-the-badge
[contributors-url]: https://github.com/siraom15/mycharacter.ai/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/siraom15/mycharacter.ai.svg?style=for-the-badge
[forks-url]: https://github.com/siraom15/mycharacter.ai/network/members
[stars-shield]: https://img.shields.io/github/stars/siraom15/mycharacter.ai.svg?style=for-the-badge
[stars-url]: https://github.com/siraom15/mycharacter.ai/stargazers
[issues-shield]: https://img.shields.io/github/issues/siraom15/mycharacter.ai.svg?style=for-the-badge
[issues-url]: https://github.com/siraom15/mycharacter.ai/issues
[license-shield]: https://img.shields.io/github/license/siraom15/mycharacter.ai.svg?style=for-the-badge
[license-url]: https://github.com/siraom15/mycharacter.ai/blob/master/LICENSE.txt
[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-black.svg?style=for-the-badge&logo=linkedin&colorB=555
[product-screenshot]: ./demo-image/main.png
[product-screenshot-2]: ./demo-image/create-character.png
