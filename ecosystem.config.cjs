module.exports = {
  apps: [
    {
      name: "nuxt",
      script: ".output/server/index.mjs",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 5029,
        NITRO_PORT: 5029,
        HOST: "127.0.0.1",
      },
    },
  ],
};
