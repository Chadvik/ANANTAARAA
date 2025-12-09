# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.




How to run and validate
Set env vars in web_app (you’ll need to do this manually because .env is ignored):
Create web_app/.env with:
    LIVEKIT_URL=... 
    LIVEKIT_API_KEY=...    
    LIVEKIT_API_SECRET=...    
    LIVEKIT_TOKEN_PORT=4000

Dev sequence:
Start the  C:\Users\ojhag\ANANTARA\ANANTAARAA\Avatar_Agent\avatar_agent.py :
uv run avatar_agent.py dev
From web_app, start the token server:
npm run token-server
In another terminal (also in web_app), start Vite:
npm run dev