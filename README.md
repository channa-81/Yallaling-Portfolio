# Yallaling Channa · Java Backend Developer

My portfolio features Java and Spring Boot projects, my work at FSS, and an optional 3D tour. The site uses HTML, CSS, JavaScript, and Three.js.

![A laptop opens to reveal the portfolio homepage](Laptop-Opening.gif)

## Featured projects

- [Job Portal API](https://github.com/channa-81/job_portal)
- [Employee Management System](https://github.com/channa-81/Employee-Management-System)
- Student microservices — [Student service](https://github.com/channa-81/Microservice_student) and [Marks service](https://github.com/channa-81/Microservice_Marks)

## Run locally

Open `index.html` directly, or serve this directory over HTTP for clipboard and résumé download support. With Python installed, run the following from the repository root.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost on port 8000](http://127.0.0.1:8000). The laptop appears on the first visit. Use **Replay intro** beside the job title to watch it again, or select **Take the 3D tour** to explore the projects.

## Development

The compiled 3D scene is included in `assets/studio.js`. To rebuild it after changing the scene source, run these commands with Node.js and npm installed.

```sh
cd scene
npm ci
npm run build
```

See [scene controls and editing instructions](scene/README.md) and [third-party notices](assets/licenses.txt).
