const port = process.env.PORT || 3001;
const url = `http://localhost:${port}/api/health`;

fetch(url)
  .then(async (response) => {
    const payload = await response.json();

    if (!response.ok || payload.status !== "ok") {
      console.error("Health check failed.", payload);
      process.exit(1);
    }

    console.log("Health check passed.");
    console.log(JSON.stringify(payload, null, 2));
  })
  .catch((error) => {
    console.error(`Unable to reach ${url}`);
    console.error(error);
    process.exit(1);
  });
