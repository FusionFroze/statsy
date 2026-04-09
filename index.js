#! /usr/bin/env node

import { program } from "commander";
import showStats from "./lib/showStats.js";
import setup from "./commands/setup.js";
import table from "text-table";
import reset from "./commands/reset.js";

program
  .command("setup")
  .description("setup your credentials for fetching package information")
  .action(setup);

program.command("reset").description("reset your credentials").action(reset);

program
  .argument("[package_name]", "name of the package", undefined)
  .option("-v, --version", "current version of the package")
  .option(
    "-s, --stars",
    "star count on the repository of the package on github",
  )
  .option(
    "-i, --issues",
    "issue count on the repository of the package on github",
  )
  .option("-d, --downloads", "download count of the package from npm registry")
  .addHelpText(
    "after",
    `\nExample usage:\n${table([
      ["  statsy", "(all packages, all stats)"],
      ["  statsy -d", "(only download count for all packages)"],
      ["  statsy example", "(all stats only for package named 'example')"],
      [
        "  statsy example -d -s",
        "(only download and star count for package named 'example')",
      ],
    ])}\n`,
  )
  .action((package_name, options) => {
    showStats(package_name, options);
  });

program.parse();
