import chalk from "chalk";
import Conf from "conf";
import { confirm } from "@inquirer/prompts";

const conf = new Conf({ projectName: "statsy" });

export default async function reset() {
  const config = conf.get();
  const credentials = Object.keys(config);

  if (credentials.length === 0) {
    console.log(
      chalk.red(
        `You don't have your credentials set yet\nRun ${chalk.white("statsy setup")} to set it up`,
      ),
    );
    process.exit(1);
  }

  const answer = await confirm({ message: "Are you sure?" });
  if (!answer) {
    process.exit(0);
  }

  conf.clear();
  console.log(
    chalk.green(
      `Your credentials have been reset\nRun ${chalk.white("statsy setup")} to set it again`,
    ),
  );
  process.exit(0);
}
