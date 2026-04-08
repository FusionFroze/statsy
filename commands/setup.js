import Conf from "conf";
import { input, password } from "@inquirer/prompts";
import chalk from "chalk";

const conf = new Conf({ projectName: "statsy" });

async function takeInput() {
  const npmUsername = await input({
    message: "Enter your NPM username:",
    required: true,
  });
  const githubUsername = await input({
    message: "Enter your GitHub username:",
    required: true,
  });
  const githubToken = await password({
    message: "Enter your Github access token:",
    required: true,
    mask: true,
  });

  const config = {
    npmUsername: npmUsername,
    githubUsername: githubUsername,
    githubToken: githubToken,
  };

  return config;
}

export default async function setup() {
  let config = conf.get();
  const credentials = Object.keys(config);

  if (credentials.length === 0) {
    try {
      const config = await takeInput();
      conf.set(config);

      console.log(
        `\nYour credentials are saved successfully.\nuse ${chalk.blue("statsy -h")} for usage information`,
      );

      process.exit(0);
    } catch (error) {
      if (error instanceof Error && error.name === "ExitPromptError") {
        console.log(chalk.magenta("Until next time 🫡"));
        process.exit(1);
      } else {
        throw error;
      }
    }
  }

  console.log(
    `Already set.\nUse ${chalk.blue("statsy reset")} to clear your current setup.`,
  );
}
